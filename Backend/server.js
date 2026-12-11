import express from 'express'
import AuthRouter from './Routers/AuthRouter.js'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config();

const app = express();
console.log("Frontend URL:", process.env.FRONTEND_URL);
app.use(cors({origin: process.env.FRONTEND_URL,credentials: true}))

const PORT = process.env.PORT || 9000

app.use(express.json());

app.use('/auth',AuthRouter)

app.get('/',(req,res)=>{
    res.send("Hello 2027!")
})

app.listen(PORT,()=>{
    console.log(`Server running successfully at ${PORT}`);
})