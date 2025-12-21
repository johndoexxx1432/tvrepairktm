import React from "react";

import { AuthProvider } from "@/contexts/AuthContext";
import { ContentProvider } from "@/contexts/ContentContext";
import { DataProvider } from "@/contexts/DataContext";
import { AdminProvider } from "@/contexts/AdminContext";
import { SettingsProvider } from "@/contexts/SettingsContext";
import { ToastProvider } from "@/contexts/ToastContext";
import { PWAProvider } from "@/contexts/PWAContext";

interface ProviderGateProps {
  children: React.ReactNode;
}

const ProviderGate: React.FC<ProviderGateProps> = ({ children }) => {
  return (
    <ToastProvider>
      <AuthProvider>
        <SettingsProvider>
          <PWAProvider>
            <ContentProvider>
              <DataProvider>
                <AdminProvider>{children}</AdminProvider>
              </DataProvider>
            </ContentProvider>
          </PWAProvider>
        </SettingsProvider>
      </AuthProvider>
    </ToastProvider>
  );
};

export default ProviderGate;
