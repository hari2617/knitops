import express from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../src/config/db.js';
const router = express.Router();

router.get('/queries',async(req,res)=>{
    const token = req.cookies.token
    const decoded = jwt.decode(token)

    try{
        const queries = await prisma.query.findMany()

        queries.filter((q)=>q.id===decoded.userId);

        //console.log(queries);

        res.status(200).json({message:"Successfully fetched queries",data:queries})
    }
    catch(err){
        console.log(err)
        res.status(500).json({message:"server error"})
    }
})


router.get('/quotations',async(req,res)=>{
    //console.log("sending quo")
    const token = req.cookies.token
    const decoded = jwt.decode(token)
    //console.log(decoded)

    try{
        const quotations = await prisma.quotation.findMany({
                            where: {
                                query: {
                                    customerId: decoded.userId
                                }
                            },
                            include: {
                                query: true
                            }
                        });

        quotations.filter((q)=>q.id===decoded.userId);

        //console.log(quotations);

        res.status(200).json({message:"Successfully fetched queries",data:quotations})
    }
    catch(err){
        console.log(err)
        res.status(500).json({message:"server error"})
    }
})

export default router