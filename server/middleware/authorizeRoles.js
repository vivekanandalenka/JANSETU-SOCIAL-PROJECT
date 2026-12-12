const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    // Check authentication
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Check role configuration
    if (
      allowedRoles.length === 0 ||
      !allowedRoles.every((role) => typeof role === "string")
    ) {
      return res.status(500).json({
        success: false,
        message: "Role authorization is not configured correctly.",
      });
    }

    // Check user permission
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to perform this action.",
      });
    }

    next();
  };
};

export default authorizeRoles;