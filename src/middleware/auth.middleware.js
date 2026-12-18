const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const tokenBlackListModel = require("../models/blackList.model");

// 1. Normal user authentication middleware
async function authMiddleware(req, res, next) {
  // Token ko cookies ya authorization header se get karo
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  // Agar token nahi mila toh unauthorized response bhejo
  if (!token) {
    return res.status(401).json({
      message: "Unauthorized access, token is missing",
    });
  }

  try {
    // 2. Check karo ki token blacklist mein toh nahi hai
    // Logout ke time token blacklist mein store kiya jata hai
    const isBlacklisted = await tokenBlackListModel.findOne({ token });

    if (isBlacklisted) {
      return res.status(401).json({
        message: "Unauthorized access, token is invalid",
      });
    }

    // 3. JWT token verify karo using JWT_SECRET
    // Verify successful hua toh decoded object return hoga
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Decoded userId ki help se database se user find karo
    const user = await userModel.findById(decoded.userId);

    // 5. Agar user database mein nahi mila toh access deny karo
    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    // 6. User ko req.user mein store kiya
    // Ab controller req.user se user access kar sakta hai
    req.user = user;

    // 7. Authentication successful
    // Request ko next middleware ya controller ke paas bhejo
    return next();
  } catch (err) {
    // Token invalid, expired ya database error aaya toh
    // Unauthorized response send karo
    return res.status(401).json({
      message: "Unauthorized access, token is invalid",
    });
  }
}

// 8. System user authentication middleware
async function authSystemUserMiddleware(req, res, next) {
  // Token ko cookies ya authorization header se get karo
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
  console.log("Cookies:", req.cookies);
  console.log("Authorization:", req.headers.authorization);

  console.log("Token:", token);
  // Agar token missing hai toh request reject karo
  if (!token) {
    return res.status(401).json({
      message: "Unauthorized access, token is missing",
    });
  }

  try {
    // 9. Check karo ki token blacklist mein hai ya nahi
    // const isBlacklisted = await tokenBlackListModel.findOne({ token });

    // if (isBlacklisted) {
    //   return res.status(401).json({
    //     message: "Unauthorized access, token is invalid",
    //   });
    // }

    // 10. JWT token verify karo
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 11. Database se user find karo
    // .select("+systemUser") use kiya kyunki schema mein
    // systemUser field select: false ho sakti hai
    // Isliye explicitly field fetch kar rahe hain
    const user = await userModel.findById(decoded.userId).select("+systemUser");

    // 12. Check karo ki user exist karta hai ya nahi
    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    // 13. Check karo ki user system user hai ya nahi
    // Agar systemUser false hai toh access deny karo
    if (!user.systemUser) {
      return res.status(403).json({
        message: "Forbidden access, not a system user",
      });
    }

    // 14. User ko req.user mein store karo
    req.user = user;

    // 15. Authentication successful
    // Request ko next middleware ya controller ke paas bhejo
    return next();
  } catch (err) {
    // JWT ya database error aaya toh error response bhejo
    return res.status(401).json({
      message: "Unauthorized access, token is invalid",
    });
  }
}

async function authSystemUserMiddleware(req, res, next) {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Unauthorized access, token is missing",
    });
  }

  const isBlacklisted = await tokenBlackListModel.findOne({ token });

  if (isBlacklisted) {
    return res.status(401).json({
      message: "Unauthorized access, token is invalid",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await userModel.findById(decoded.userId).select("+systemUser");
    if (!user.systemUser) {
      return res.status(403).json({
        message: "Forbidden access, not a system user",
      });
    }

    req.user = user;

    return next();
  } catch (err) {
    return res.status(401).json({
      message: "Unauthorized access, token is invalid",
    });
  }
}

// Dono middleware ko export kiya
module.exports = {
  authMiddleware,
  authSystemUserMiddleware,
};
