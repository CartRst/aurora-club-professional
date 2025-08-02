import { usePermissions } from './usePermissions';

export const useAdmin = () => {
  const { isAdmin, loading } = usePermissions();
  
  return { isAdmin, loading };
};