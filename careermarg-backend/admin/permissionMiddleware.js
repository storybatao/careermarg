// This middleware checks if the logged-in user's role has the required permissions for an action.
const authorize = (category, permission) => {
    return (req, res, next) => {
        const { admin } = req;

        if (admin && admin.role && admin.role.name === 'Super Admin') {
            // Super Admin always has access.
            return next();
        }
        
        if (admin && admin.role && admin.role.permissions && admin.role.permissions[category] && admin.role.permissions[category][permission]) {
            // Check if the user's role has the specific permission (e.g., careers.create)
            return next();
        }

        res.status(403).json({ message: `Not authorized. Requires permission: ${category}.${permission}` });
    };
};

export { authorize };
