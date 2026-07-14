import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import cors from 'cors';


const app = express();

app.use(cors({origin:'http://localhost:3000',credentials:true}));
app.use(cookieParser());
 
function verifyJwt(req,res,next){
    try {
        let access_token = req.cookies?.access_token ?? false;
        if(access_token){ 
            req.user = jwt.verify(access_token,'anup');
            if(!req.user) next();
            req.headers['x-user-data'] = JSON.stringify(req.user);
        }
        if(req.path == '/auth/me' && req.user)    
            return res.status(200).json({success:true , msg:'authorized' , user:req.user , error:null});
        if(req.path == '/auth/me' && !req.user)    
            return res.status(401).json({success:true , msg:'unauthorized' , user:null , error:null});
        next();
    } catch (err) {
        console.log(err)
        return res.json({success:false , msg:err , data:null , error:err})
    }
} 
app.use(verifyJwt); 

app.use('/auth',createProxyMiddleware({
    target:'http://localhost:4041/auth',
    changeOrigin:true,
})); 

app.use('/course',createProxyMiddleware({
    target:'http://localhost:4042/course',
    changeOrigin:true,
    pathRewrite:{'^/course':''},
    proxyTimeout:5000,
    timeout:7000
}));

app.use('/teach',createProxyMiddleware({
    target:'http://localhost:4044',
    changeOrigin:true,
    proxyTimeout:5000,
    timeout:7000
}));


app.use('/user',createProxyMiddleware({
    target:'http://localhost:4043/user',
    changeOrigin:true,
    proxyTimeout:5000,
    timeout:7000
}));


app.listen(4040,()=>{console.log('api_gateway on 4040')}); 