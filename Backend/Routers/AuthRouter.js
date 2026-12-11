import express from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt';
import {prisma} from '../src/config/db.js';
const router = express.Router();

router.post('/login',(req,res)=>{
    const received = req.body;
    res.send("Successfully received!");
    console.log(received);
})

router.post('/signup',async(req,res)=>{
     try {
        const { fullName, contactNumber, password } = req.body;

        // 1. Validate input
        if (!fullName || !contactNumber || !password) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must contain at least 8 characters'
            });
        }

        // 2. Check whether user already exists
        const existingUser = await prisma.user.findUnique({
            where: { phoneNumber:contactNumber }
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Contact number already registered'
            });
        }

        // 3. Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 4. Save user in database
        const user = await prisma.user.create({
            data: {
                name:fullName,
                phoneNumber:contactNumber,
                passwordHash: hashedPassword,
                type:"CLIENT"
            }
        });

        // 5. Generate JWT token (valid for 3 days)
        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: '3d' }
        );

        // 6. Store JWT in HTTP-only cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 3 * 24 * 60 * 60 * 1000
        });

        // 7. Send response
        return res.status(201).json({
            message: 'Signup successful',
            user: {
                id: user.id,
                fullName: user.fullName,
                contactNumber: user.contactNumber
            }
        });

    } catch (error) {
        console.error('Signup error:', error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
})


export default router