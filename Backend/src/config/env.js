import dotenv from "dotenv"

dotenv.config()

export const env = {
    port:process.env.PORT || 5000,
    nodeenv:process.env.NODE_ENV,
    clientUrl:process.env.CLIENT_URL,
    db:{
        host:process.env.DB_HOST,
        port:process.env.DB_PORT,
        user:process.env.DB_USER,
        password:process.env.DB_PASSWORD,
        name:process.env.DB_NAME,
       
    }
     
}