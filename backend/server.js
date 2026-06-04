const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password:process.env.DB_PASSWORD,
    database:process.env.DB_NAME
});
db.connect((err) =>{
    if(err) {
        console.log('Database connection failed:', err);
    } else{
        console.log('Connected to epms database');
        checkDefaultUser();
    }
});

const checkDefaultUser = async () => {
    db.query('SELECT * FROM users LIMIT 1', async (err, result) =>{
        if(err) return;
        if(result.length === 0) {
            const hashedpassword = await bcrypt.hash('admin123', 10);
            db.query('INSERT INTO users (username, password, role) VALUES (?,?,?)',
                ['admin', hashedpassword, 'admin'], (err) => {
                    if(!err) console.log('Default user created: admin / admin123');
                });
        }
    });
};

const verifyToken = (req, res, next) =>{
    const token = req.headers['authorization']?.split(' ')[1];
    if(!token) {
        return res.status(401).json({ message: 'access denied' });
    }
    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verified;
        next();

    } catch (error) {
        res.status(401).json({ message: 'Invalid token' });
    }
};

app.post('/api/login', (req,res) =>{
    const { username, password } = req.body;

    db.query('SELECT * FROM users WHERE username = ?', [username], async (err,result) =>{
        if(err || result.length === 0) {
            return res.status(401).json({ message: 'invalid credentials' });
        }
        const user = result[0];
        const validpassword = await bcrypt.compare(password, user.password);

        if(!validpassword) {
            return res.status(401).json({ message: 'invalid credentials' });
        }

        const token = jwt.sign(
            {id: user.id, username: user.username, role: user.role},
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );
        res.json({ token, username:user.username, role: user.role});
    });
});

app.post('/api/signup', async (req,res) =>{
    const { username, password } = req.body;

    if(!username || !password) {
        return res.status(400).json({ message: 'Username and password are required' });
    }

    if(password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    db.query('SELECT id FROM users WHERE username = ?', [username], async (err,result) =>{
        if(err) return res.status(500).json({ error: err.message });
        if(result.length > 0) {
            return res.status(409).json({ message: 'Username already exists' });
        }

        const hashedpassword = await bcrypt.hash(password, 10);
        db.query(
            'INSERT INTO users (username, password, role) VALUES (?,?,?)',
            [username, hashedpassword, 'user'],
            (err) => {
                if(err) return res.status(500).json({ error: err.message });
                res.status(201).json({ message: 'Account created' });
            }
        );
    });
});



app.get('/api/employees', (req,res) =>{
    const sql = `SELECT e.*,d.departmentname FROM employees e LEFT JOIN departments d ON e.departmentcode = d.departmentcode ORDER BY e.employeenumber DESC`;
    db.query(sql, (err, result) =>{
        if(err) return res.status(500).json({ error: err.message });
        res.json(result);
    });
});

app.get('/api/employees/:id', (req,res) =>{
    db.query('SELECT * FROM employees WHERE employeenumber = ?', [req.params.id], (err, result) =>{
        if(err) return res.status(500).json({error: err.message });
        res.json(result[0] || null);
    });
});


app.post('/api/employees', (req,res) =>{
    const{ firstname,lastname,position,address,telephone, gender, hireddate, departmentcode } = req.body;
    const safeHiredDate = hireddate || null;
    const safeDepartmentCode = departmentcode || null;

    db.query( 'INSERT INTO employees(firstname,lastname,position,address,telephone, gender, hireddate, departmentcode) VALUES(?,?,?,?,?,?,?,?)',[firstname,lastname,position,address,telephone, gender, safeHiredDate, safeDepartmentCode],
        (err, result) => {
            if(err) return res.status(500).json({ error: err.message});
            res.json({ message: 'Employee created', id: result.insertId });
        }
    );
});


app.put('/api/employees/:id', (req,res) => {
    const{ firstname,lastname,position,address,telephone, gender, hireddate, departmentcode } = req.body;
    const safeHiredDate = hireddate || null;
    const safeDepartmentCode = departmentcode || null;

    db.query('UPDATE employees SET  firstname=?,lastname=?,position=?,address=?,telephone=?, gender=?, hireddate=?, departmentcode=? WHERE employeenumber=?',[firstname,lastname,position,address,telephone, gender, safeHiredDate, safeDepartmentCode,req.params.id],
        (err) =>{
            if(err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Employee updated' });
        }
    );
});

app.delete('/api/employees/:id', (req,res) =>{
    db.query('DELETE FROM employees WHERE employeenumber =?', [req.params.id], (err) =>{
    
        if(err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Employee deleted' });
    });
});


app.get('/api/departments', (req,res) =>{
    db.query('SELECT * FROM departments ORDER BY  departmentcode', (err, result) =>{
        if(err) return res.status(500).json({ error: err.message });
        res.json(result);
    });
});

app.post('/api/departments', (req, res) =>{
    const{ departmentcode, departmentname, grosssalary, totaldeduction} = req.body;

    db.query('INSERT INTO departments(departmentcode, departmentname, grosssalary, totaldeduction) VALUES (?,?,?,?)',[departmentcode, departmentname, grosssalary || 0, totaldeduction ||0],
        (err) =>{

           if(err) return res.status(500).json({ error: err.message });
           res.json({ message: 'Department created' }); 
        }
    );
});

app.put('/api/departments/:code', (req,res) =>{
    const{ departmentname, grosssalary, totaldeduction} = req.body;
    db.query('UPDATE departments SET departmentname=?,grosssalary=?,totaldeduction=? WHERE departmentcode=?',
        [departmentname, grosssalary, totaldeduction, req.params.code],
        (err) =>{
            if(err) return res.status(500).json({error: err.message });
            res.json({ message: 'Department updated' });
        }
    );
});

app.delete('/api/departments/:code', (req,res) =>{
    db.query('DELETE FROM departments WHERE departmentcode =?', [req.params.code], (err) =>{
        if(err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Department deleted' });
    });
});

app.post('/api/salary', (req, res) => {
    const { employeenumber, grosssalary, totaldeduction, month } = req.body;
    
    db.query(
        'INSERT INTO salary (employeenumber, grosssalary, totaldeduction, month) VALUES (?, ?, ?, ?)',
        [employeenumber, grosssalary, totaldeduction, month],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Salary record created', id: result.insertId });
        }
    );
});

// Get salary by employee (for update/retrieve)
app.get('/api/salary/employee/:id', (req, res) => {
    db.query('SELECT * FROM salary WHERE employeenumber = ? ORDER BY month DESC', [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result);
    });
});

// Update salary record (only for salary form)
app.put('/api/salary/:id', (req, res) => {
    const { grosssalary, totaldeduction, month } = req.body;
    
    db.query(
        'UPDATE salary SET grosssalary=?, totaldeduction=?, month=? WHERE id=?',
        [grosssalary, totaldeduction, month, req.params.id],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Salary updated' });
        }
    );
});

// Get all salary report
app.get('/api/salary/report', (req, res) => {
    const sql = `
        SELECT s.*, e.firstname, e.lastname, e.position, d.departmentname
        FROM salary s
        JOIN employees e ON s.employeenumber = e.employeenumber
        LEFT JOIN departments d ON e.departmentcode = d.departmentcode
        ORDER BY s.month DESC, e.lastname ASC
    `;
    db.query(sql, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result);
    });
});

// Search payroll (compound search)
app.get('/api/salary/search', (req, res) => {
    const { firstName, lastName, position, department, month } = req.query;
    let sql = `
        SELECT e.firstname, e.lastname, e.position, e.employeenumber,
               d.departmentname, s.grosssalary, s.totaldeduction, s.netsalary, s.month
        FROM salary s
        JOIN employees e ON s.employeenumber = e.employeenumber
        LEFT JOIN departments d ON e.departmentcode = d.departmentcode
        WHERE 1=1
    `;
    const params = [];
    
    if (firstName) { sql += ' AND e.firstname LIKE ?'; params.push(`%${firstName}%`); }
    if (lastName) { sql += ' AND e.lastname LIKE ?'; params.push(`%${lastName}%`); }
    if (position) { sql += ' AND e.position LIKE ?'; params.push(`%${position}%`); }
    if (department) { sql += ' AND d.departmentname LIKE ?'; params.push(`%${department}%`); }
    if (month) { sql += ' AND s.month = ?'; params.push(month); }
    
    sql += ' ORDER BY s.netsalary DESC';
    
    db.query(sql, params, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result);
    });
});

// Get report statistics
app.get('/api/salary/stats', (req, res) => {
    const sql = `
        SELECT 
            COUNT(DISTINCT e.employeenumber) as totalEmployees,
            SUM(s.grosssalary) as totalGross,
            SUM(s.totaldeduction) as totalDeductions,
            SUM(s.netsalary) as totalNet,
            AVG(s.netsalary) as avgNet
        FROM salary s
        JOIN employees e ON s.employeenumber = e.employeenumber
    `;
    db.query(sql, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result[0]);
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

// Add this DELETE endpoint for salary records
app.delete('/api/salary/:id', (req, res) => {
    db.query('DELETE FROM salary WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Salary record deleted' });
    });
});
