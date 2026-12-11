import express from 'express'
import 'dotenv/config';
import AuthRoute from './Routers/AuthRouter.js'

const app = express();

const PORT = process.env.PORT || 9000

app.use(express.json());

app.use('/auth',AuthRoute)

app.get('/',(req,res)=>{
    res.send("Hello 2027!")
})

app.listen(PORT,()=>{
    console.log(`Server running successfully at ${PORT}`);
})