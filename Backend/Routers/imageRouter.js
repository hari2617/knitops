import express from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt';
import {prisma} from '../src/config/db.js';
import upload from '../middleware/upload.js';
import imageController from '../controllers/imageController.js';





const router = express.Router();

router.post('/ref',upload.array("images",10),imageController,async(req,res)=>{
    console.log("in")
    const token = req.cookies.token
    const  decoded = jwt.decode(token);
    const {id,product,quantity,fabric,gsm,selectedSizes,selectedColorCodes,customization,deliveryDate,notes} = req.body;
    console.log(id)
    try{
        const query = await prisma.query.create({
        data: {
                productId:id,
                customerId:decoded.userId,
                quantity: Number(quantity),
                fabricComposition:fabric,
                gsm:Number(gsm),
                sizes: JSON.parse(selectedSizes),
                colors: JSON.parse(selectedColorCodes),
                customization:customization,
                proposedDeliveryDate:new Date(deliveryDate),
                additionalRequirements:notes,
                referenceFiles : req.imageURL || [],
                status:"QUERY_SENT"
               
            }
        })

        res.status(201).json({message:"Query sent successfully"});
        
    }catch(err){
        console.log(err);
        res.status(500).json({message:"server error"})
    }
    
    
})

export default router;