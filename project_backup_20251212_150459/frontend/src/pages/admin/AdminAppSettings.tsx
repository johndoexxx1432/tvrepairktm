import React, { useEffect, useState, useCallback, useContext, createContext } from "react";




const AdminAppSettings: React.FC = () => {
    
    return (
        <div>
            <h2 className="text-xl font-semibold mb-4">Application Settings</h2>
            <div className="space-y-4 p-4 border rounded-md bg-gray-50">
                <p className="text-sm text-gray-600">
                    There are currently no global application settings to manage.
                </p>
            </div>
        </div>
    );
};

export default AdminAppSettings;
