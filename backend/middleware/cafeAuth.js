const cafeAuth = (req, res, next) => {
    const cafeId = req.headers['x-cafe-id'] || req.query.cafeId;
    
    if (!cafeId) {
        return res.status(400).json({error: 'Cafe ID required'});
    }
    
    req.cafeId = parseInt(cafeId);
    next();
};

// Kombinuj sa postojećim Auth.authenticate()
const authenticateWithCafe = [Auth.authenticate(), cafeAuth];

module.exports = {
    cafeAuth,
    authenticateWithCafe
}; 