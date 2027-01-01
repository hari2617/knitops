import express from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt';
import {prisma} from '../src/config/db.js';
const router = express.Router();

router.post('/login',async(req,res)=>{
    const {contactNumber,password} = req.body;

    try{
        const user =await prisma.user.findUnique({
            where : {phoneNumber:contactNumber}
        })
        //console.log(user)
        if(!user){
            return res.status(404).json({"message":"User not found. Create an account."})
        }
        
        const isMatch = await bcrypt.compare(password,user.passwordHash);
        console.log("pass",isMatch);
        if(!isMatch){
            return res.status(400).json({"message":"Contact number or Password is incorrect"});
        }

        const token = jwt.sign(
            { userId: user.id,type:user.type },
            process.env.JWT_SECRET,
            { expiresIn: '3d' }
        );
        // console.log(token);
        // 6. Store JWT in HTTP-only cookie
        res.cookie('token', token, {
            httpOnly: true,
            maxAge: 3 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({ message: 'Login successful', type: user.type });
    }
    catch(err){
        console.log(err);
    }

    res.send("success")
    
})

router.post('/signup',async(req,res)=>{
     try {
        const { fullName, contactNumber, password } = req.body;
        console.log({fullName,contactNumber,password})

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
        const newPassword = "11111111"
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        console.log(hashedPassword)

        // 4. Save user in database
        const user = await prisma.user.create({
            data: {
                name:fullName,
                phoneNumber:contactNumber,
                passwordHash: hashedPassword,
                type:"CLIENT"
            }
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

router.get('/check', (req, res) => {
  const token = req.cookies?.token

  if (!token) {
    return res.status(404).json({ message: 'User should login first' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    if (decoded?.type === 'COMPANY') {
      return res.status(403).json({ message: 'No access' })
    }

    return res.status(200).json({ message: 'authorised person' })
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session' })
  }
})

router.post('/logout', (req, res) => {
  res.clearCookie('token', { httpOnly: true })
  return res.status(200).json({ message: 'Logged out successfully' })
})

router.get('/me', async (req, res) => {
  const token = req.cookies?.token
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized. Please log in.' })
  }

  let decoded
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session.' })
  }

  if (!decoded?.userId) {
    return res.status(401).json({ message: 'Unauthorized. Please log in.' })
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        phoneNumber: true,
        type: true,
      },
    })

    if (!user) {
      return res.status(401).json({ message: 'User account not found.' })
    }

    return res.status(200).json({ user })
  } catch (err) {
    console.error('Error fetching current user:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

export default router