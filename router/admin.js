const bycrypt = require('bcrypt');
const express = require('express');
const router = express.Router();
const microtikSchema = require('../router/microtikSchema');
const jsonwebtoken = require('jsonwebtoken');
const ratelimit=require('express-rate-limit');
const rate = ratelimit({
    windowMs: 5 * 60 * 1000,
    max: 5,
    skipSuccessfulRequests: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many login attempts. Try again in 5 min'
    }
});
router.post('/register',rate, async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password||!process.env.ADMINUSERNAME||!process.env.PASSWORD) {
        return res.status(400).json({ success: false, message: 'Username and password are required' });
    }else{
        try {

            const hashedPassword = await bycrypt.compare(password, process.env.PASSWORD);   
          if(!hashedPassword){
            return res.status(401).json({ success: false, message: 'Invalid password' });
          }
          const  token=jsonwebtoken.sign({ username: process.env.ADMINUSERNAME}, process.env.JWTSECRET, { expiresIn: '12h' });
          res.cookie('token', token, { httpOnly: true, secure: false,sameSite: 'lax', maxAge: 12 * 60 * 60 * 1000 }); // 12 hours
            return res.status(200).json({ success: true, message: 'ADMIN logged in successfully' });

        } catch (error) {
            return res.status(500).json({ success: false, message: 'Error occurred while hashing password' });
        }
    }
});

router.get('/summary', async (req, res) => {
    const token = req.cookies.token;
    if (!token) {
        return res.status(401).json({ success: false, message: 'No token provided' });
    }else{
     try {
        const decoded = jsonwebtoken.verify(token, process.env.JWTSECRET);
        if (decoded.username === process.env.ADMINUSERNAME) {
            const  arrayS=["SUCCESS","EXPIRED"];
            const  planPrices={"30min":5,"1hr":10,"2hrs":20,"3hrs":30,"4hrs":40,"5hrs":50,"10hrs":100,"1day":200,"4day":250,"7day":350,"15day":500,"1month":1000};
            const summary=await microtikSchema.find({status:{$in:arrayS}});
            const  total=summary.reduce((acc, record) => acc + (planPrices[record.planName] || 0), 0);    
            return res.status(200).json({ success: true, message: 'Token is valid', data: { username: decoded.username,collected:total,summary:summary } });
        } else {
            return res.status(401).json({ success: false, message: 'Invalid token' });
        }
    } catch (error) {
        return res.status(401).json({ success: false, message: 'Invalid token' });  
    }
    }
   
  
});
router.delete('/delete/:id', async (req, res) => {
    const token = req.cookies.token;
    if (!token) {
        return res.status(401).json({ success: false, message: 'No token provided' });
    }
    try {
        const decoded = jsonwebtoken.verify(token, process.env.JWTSECRET);
        if (decoded.username === process.env.ADMINUSERNAME) {
            const record = await microtikSchema.findByIdAndDelete(req.params.id);
            if (!record) {
                return res.status(404).json({ success: false, message: 'Record not found' });
            }
            return res.status(200).json({ success: true, message: 'Record deleted successfully' });
        } else {
            return res.status(401).json({ success: false, message: 'Invalid token' });
        }
    } catch (error) {
        return res.status(401).json({ success: false, message: 'Invalid token' });
    }
});
router.get('/logout', (req, res) => {
    res.clearCookie('token');
    return res.status(200).json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;