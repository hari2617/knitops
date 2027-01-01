import express from 'express'

import AuthRouter from './Routers/AuthRouter.js'
import ImageRouter from './Routers/imageRouter.js'
import GetDataRouter from './Routers/getDataRouter.js'
import PaymentRouter from './Routers/paymentRouter.js'
import updateStatusRouter from './Routers/updateStatusRouter.js'
import companyProductRouter from './Routers/company/productsRouter.js'
import companyResourceRouter from './Routers/company/resourcesRouter.js'
import companyQueryRouter from './Routers/company/queriesRouter.js'
import companyContractRouter from './Routers/company/contractsRouter.js'
import companyOrderRouter from './Routers/company/ordersRouter.js'
import companyDashboardRouter from './Routers/company/dashboardRouter.js'

import cors from 'cors'
import dotenv from 'dotenv'
import cookieParser from 'cookie-parser'

dotenv.config();

const app = express();
console.log("Frontend URL:", process.env.FRONTEND_URL);
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }))

const PORT = process.env.PORT || 9000

app.use(express.json());
app.use(cookieParser())

app.use('/auth', AuthRouter)
app.use('/image', ImageRouter)
app.use('/data', GetDataRouter)
app.use('/update', updateStatusRouter)
app.use('/payment', PaymentRouter)
app.use('/company/products', companyProductRouter)
app.use('/company/resources', companyResourceRouter)
app.use('/company/queries', companyQueryRouter)
app.use('/company/contracts', companyContractRouter)
app.use('/company/orders', companyOrderRouter)
app.use('/company/dashboard', companyDashboardRouter)


app.get('/', (req, res) => {
    res.send("Hello 2027!")
})

app.listen(PORT, () => {
    console.log(`Server running successfully at ${PORT}`);
})