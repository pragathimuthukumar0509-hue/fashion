
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const { MongoClient } = require('mongodb');
require('dotenv').config();

const app = express();
const port = 5000;

app.use(express.json());
app.use(cors());
const secretKey = 'your-secret-key';

// MongoDB Connection
const client = new MongoClient(process.env.MONGO_URL);

let users;

async function connectDB() {
    try {
        await client.connect();

      const db = client.db("niva");
       users = db.collection("house");

        console.log("MongoDB Connected Successfully");
      

        app.get('/', async(req, res)=>{
            res.send("hello")
        }
    )
      // Register route
            app.post('/register', async (req, res) => {
                try {
                    const { username, password } = req.body;

                    if (!username || !password) {
                        return res.status(400).json({ message: "Username and password required" });
                    }

                    const existingUser = await users.findOne({ username });

                    if (existingUser) {
                        return res.status(409).json({ message: "User already exists" });
                    }

                    const hashedPassword = await bcrypt.hash(password, 10);

                    await users.insertOne({
                        username,
                        password: hashedPassword
                    });

                    res.sendStatus(201);
                    console.log("User registered Successfully");

                } catch (error) {
                    res.status(500).json({ message: "Register failed" });
                    console.log(error);
                }
            });

      // Login route
            app.post('/login', async (req, res) => {
                try {
                    const { username, password } = req.body;

                    const user = await users.findOne({ username });
                    
            console.log("Login username:", username);
            console.log("MongoDB user:", user);

                    if (!user) {
                        return res.status(401).json({
                            message: "User not found. Please signup first"
                        });
                    }

                    const isValiduser = await bcrypt.compare(password, user.password);

            console.log("Password matched:", isValiduser);


                    if (!isValiduser) {
                        return res.status(401).json({
                            message: "Password does not match"
                        });
                    }

                    const token = jwt.sign(
                        { username },
                        secretKey,
                        { expiresIn: '1hr' }
                    );

                    res.json({ token });
                    console.log("Login Successfully");

                } catch (error) {
                    res.status(500).json({ message: "Login failed" });
                    console.log(error);
                }
            });


    } catch (error) {
        console.log("MongoDB Connection Error:", error);
    }
}

connectDB();




        app.listen(port, () => {
            console.log("Running on Port", port);
        });
