const express=require("express")
const cors=require("cors")
const nodemailer=require("nodemailer")

const {
WebpayPlus,
Options,
IntegrationCommerceCodes,
IntegrationApiKeys,
Environment
}=require("transbank-sdk")

const app=express()
app.use(cors())
app.use(express.json())

let reservaGlobal=null

const tx=new WebpayPlus.Transaction(
new Options(
IntegrationCommerceCodes.WEBPAY_PLUS,
IntegrationApiKeys.WEBPAY,
Environment.Integration
)
)

app.post("/webpay/create",async(req,res)=>{

reservaGlobal=req.body.reserva

const response=await tx.create(
"orden_"+Date.now(),
"sesion_"+Date.now(),
req.body.amount,
"https://TU_URL_PUBLICA/webpay/commit"
)

res.json(response)

})

app.post("/webpay/commit",async(req,res)=>{

const token=req.body.token_ws

await tx.commit(token)

const transporter=nodemailer.createTransport({
service:"gmail",
auth:{
user:"thomas.moyano42@gmail.com",
pass:"TU_APP_PASSWORD"
}
})

await transporter.sendMail({
from:"JP Lodge",
to:"thomas.moyano42@gmail.com",
subject:"Nueva Reserva",
html:`
<h2>Nueva Reserva JP Lodge</h2>
<p>Nombre: ${reservaGlobal.nombre}</p>
<p>Teléfono: ${reservaGlobal.fono}</p>
<p>Check-in: ${reservaGlobal.ci}</p>
<p>Check-out: ${reservaGlobal.co}</p>
<p>Noches: ${reservaGlobal.noches}</p>
`
})

res.redirect("http://localhost:5500/gracias.html")

})

app.listen(3000,()=>console.log("Servidor listo"))