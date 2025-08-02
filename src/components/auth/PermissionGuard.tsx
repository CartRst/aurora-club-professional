import React from 'react';
import { usePermissions, AppRole } from '@/hooks/usePermissions';
import { Navigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, AlertTriangle } from 'lucide-react';

interface PermissionGuardProps {
  children: React.ReactNode;
  requiredRoles?: AppRole[];
  fallbackPath?: string;
  showAccessDenied?: boolean;
}

export default function PermissionGuard({
  children,
  requiredRoles = ['user'],
  fallbackPath = '/dashboard',
  showAccessDenied = false
}: PermissionGuardProps) {
  const { hasAnyRole, loading, userRoles } = usePermissions();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const hasPermission = hasAnyRole(requiredRoles);

  if (!hasPermission) {
    if (showAccessDenied) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                <Shield className="h-6 w-6 text-destructive" />
              </div>
              <CardTitle className="text-xl">Acesso Negado</CardTitle>
              <CardDescription>
                Você não tem permissão para acessar esta página
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-muted-foreground">
                <p>Suas permissões atuais:</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {userRoles.map((role) => (
                    <span
                      key={role}
                      className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-sm text-muted-foreground">
                <p>Permissões necessárias:</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {requiredRoles.map((role) => (
                    <span
                      key={role}
                      className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>
              <div className="pt-4">
                <button
                  onClick={() => window.history.back()}
                  className="w-full rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
                >
                  Voltar
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return <Navigate to={fallbackPath} replace />;
  }

  return <>{children}</>;
}

// Componentes específicos para diferentes níveis de acesso
export function AdminOnly({ children, ...props }: Omit<PermissionGuardProps, 'requiredRoles'>) {
  return (
    <PermissionGuard requiredRoles={['admin']} {...props}>
      {children}
    </PermissionGuard>
  );
}

export function ModeratorOrAdmin({ children, ...props }: Omit<PermissionGuardProps, 'requiredRoles'>) {
  return (
    <PermissionGuard requiredRoles={['admin', 'moderator']} {...props}>
      {children}
    </PermissionGuard>
  );
}

export function AuthenticatedOnly({ children, ...props }: Omit<PermissionGuardProps, 'requiredRoles'>) {
  return (
    <PermissionGuard requiredRoles={['user', 'moderator', 'admin']} {...props}>
      {children}
    </PermissionGuard>
  );
} 