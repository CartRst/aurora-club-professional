import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { usePermissions } from '@/hooks/usePermissions';
import { Navigate } from 'react-router-dom';
import { 
  Crown, 
  Users, 
  Gift, 
  BarChart3, 
  Settings, 
  Shield, 
  Activity,
  Database,
  FileText,
  Bell,
  Calendar,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign,
  MapPin,
  Tag,
  Filter,
  Search,
  Download,
  Upload,
  RefreshCw,
  Eye,
  Edit,
  Trash2,
  Plus,
  MoreHorizontal,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';

import AdminDashboard from '@/components/admin/AdminDashboard';
import AdminUsers from '@/components/admin/AdminUsers';
import AdminBenefits from '@/components/admin/AdminBenefits';
import AdminRedemptions from '@/components/admin/AdminRedemptions';
import AdminUserRoles from '@/components/admin/AdminUserRoles';

const Admin = () => {
  const { user } = useAuth();
  const { isAdmin, loading } = usePermissions();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Dados simulados para demonstração
  const systemStats = {
    totalUsers: 1247,
    activeUsers: 892,
    totalBenefits: 156,
    activeBenefits: 142,
    totalRedemptions: 3421,
    pendingRedemptions: 89,
    revenue: 45678.90,
    growthRate: 12.5
  };

  const recentActivities = [
    { id: 1, type: 'user_registration', user: 'João Silva', time: '2 min atrás', status: 'success' },
    { id: 2, type: 'benefit_redemption', user: 'Maria Santos', time: '5 min atrás', status: 'pending' },
    { id: 3, type: 'admin_action', user: 'Admin', time: '10 min atrás', status: 'info' },
    { id: 4, type: 'system_alert', user: 'Sistema', time: '15 min atrás', status: 'warning' }
  ];

  const systemHealth = {
    database: { status: 'healthy', uptime: '99.9%', responseTime: '45ms' },
    api: { status: 'healthy', uptime: '99.8%', responseTime: '120ms' },
    storage: { status: 'warning', uptime: '95.2%', responseTime: '200ms' },
    auth: { status: 'healthy', uptime: '99.9%', responseTime: '30ms' }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'user_registration': return <Users className="h-4 w-4" />;
      case 'benefit_redemption': return <Gift className="h-4 w-4" />;
      case 'admin_action': return <Shield className="h-4 w-4" />;
      case 'system_alert': return <AlertTriangle className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Painel Administrativo</h1>
              <p className="text-gray-600">Gerencie todo o sistema Aurora Club</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Exportar Dados
              </Button>
              <Button variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Atualizar
              </Button>
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                <CheckCircle className="h-3 w-3 mr-1" />
                Sistema Online
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{systemStats.totalUsers.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+{systemStats.growthRate}%</span> este mês
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Benefícios Ativos</CardTitle>
              <Gift className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{systemStats.activeBenefits}</div>
              <p className="text-xs text-muted-foreground">
                {systemStats.totalBenefits} total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Resgates Pendentes</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{systemStats.pendingRedemptions}</div>
              <p className="text-xs text-muted-foreground">
                {systemStats.totalRedemptions.toLocaleString()} total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Receita Mensal</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">R$ {systemStats.revenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+8.2%</span> vs mês anterior
              </p>
            </CardContent>
          </Card>
        </div>

        {/* System Health */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="h-5 w-5 mr-2" />
                Saúde do Sistema
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(systemHealth).map(([service, data]) => (
                  <div key={service} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(data.status).split(' ')[1]}`}></div>
                      <span className="font-medium capitalize">{service}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">{data.uptime}</span> uptime • {data.responseTime}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="h-5 w-5 mr-2" />
                Atividades Recentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-center space-x-3">
                    <div className={`p-2 rounded-full ${getStatusColor(activity.status).split(' ')[1]}`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {activity.user}
                      </p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Gerenciamento do Sistema</CardTitle>
                <CardDescription>
                  Controle completo de usuários, benefícios, permissões e configurações
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <Input
                  placeholder="Buscar..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64"
                />
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="active">Ativos</SelectItem>
                    <SelectItem value="pending">Pendentes</SelectItem>
                    <SelectItem value="inactive">Inativos</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="dashboard" className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Dashboard
                </TabsTrigger>
                <TabsTrigger value="users" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Usuários
                </TabsTrigger>
                <TabsTrigger value="roles" className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Permissões
                </TabsTrigger>
                <TabsTrigger value="benefits" className="flex items-center gap-2">
                  <Gift className="h-4 w-4" />
                  Benefícios
                </TabsTrigger>
                <TabsTrigger value="redemptions" className="flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Resgates
                </TabsTrigger>
                <TabsTrigger value="settings" className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Configurações
                </TabsTrigger>
              </TabsList>

              <TabsContent value="dashboard" className="mt-6">
                <AdminDashboard />
              </TabsContent>

              <TabsContent value="users" className="mt-6">
                <AdminUsers />
              </TabsContent>

              <TabsContent value="roles" className="mt-6">
                <AdminUserRoles />
              </TabsContent>

              <TabsContent value="benefits" className="mt-6">
                <AdminBenefits />
              </TabsContent>

              <TabsContent value="redemptions" className="mt-6">
                <AdminRedemptions />
              </TabsContent>

              <TabsContent value="settings" className="mt-6">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Configurações Gerais */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Configurações Gerais</CardTitle>
                        <CardDescription>
                          Configurações básicas do sistema
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="site-name">Nome do Site</Label>
                          <Input id="site-name" defaultValue="Aurora Club" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="site-description">Descrição</Label>
                          <Textarea 
                            id="site-description" 
                            defaultValue="Plataforma de benefícios exclusivos"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="contact-email">Email de Contato</Label>
                          <Input id="contact-email" type="email" defaultValue="contato@auroraclub.com" />
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch id="maintenance-mode" />
                          <Label htmlFor="maintenance-mode">Modo Manutenção</Label>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Configurações de Segurança */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Segurança</CardTitle>
                        <CardDescription>
                          Configurações de segurança e autenticação
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center space-x-2">
                          <Switch id="two-factor" defaultChecked />
                          <Label htmlFor="two-factor">Autenticação 2FA</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch id="email-verification" defaultChecked />
                          <Label htmlFor="email-verification">Verificação de Email</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch id="session-timeout" />
                          <Label htmlFor="session-timeout">Timeout de Sessão</Label>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="session-duration">Duração da Sessão (minutos)</Label>
                          <Input id="session-duration" type="number" defaultValue="60" />
                        </div>
                      </CardContent>
                    </Card>

                    {/* Configurações de Notificações */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Notificações</CardTitle>
                        <CardDescription>
                          Configurações de notificações do sistema
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center space-x-2">
                          <Switch id="email-notifications" defaultChecked />
                          <Label htmlFor="email-notifications">Notificações por Email</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch id="push-notifications" />
                          <Label htmlFor="push-notifications">Notificações Push</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch id="admin-alerts" defaultChecked />
                          <Label htmlFor="admin-alerts">Alertas para Administradores</Label>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="notification-frequency">Frequência de Relatórios</Label>
                          <Select defaultValue="daily">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="hourly">A cada hora</SelectItem>
                              <SelectItem value="daily">Diário</SelectItem>
                              <SelectItem value="weekly">Semanal</SelectItem>
                              <SelectItem value="monthly">Mensal</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Backup e Manutenção */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Backup e Manutenção</CardTitle>
                        <CardDescription>
                          Configurações de backup e manutenção do sistema
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center space-x-2">
                          <Switch id="auto-backup" defaultChecked />
                          <Label htmlFor="auto-backup">Backup Automático</Label>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="backup-frequency">Frequência de Backup</Label>
                          <Select defaultValue="daily">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="hourly">A cada hora</SelectItem>
                              <SelectItem value="daily">Diário</SelectItem>
                              <SelectItem value="weekly">Semanal</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Button variant="outline" className="w-full">
                          <Download className="h-4 w-4 mr-2" />
                          Fazer Backup Manual
                        </Button>
                        <Button variant="outline" className="w-full">
                          <Upload className="h-4 w-4 mr-2" />
                          Restaurar Backup
                        </Button>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Ações do Sistema */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Ações do Sistema</CardTitle>
                      <CardDescription>
                        Ações administrativas importantes
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Button variant="outline" className="flex flex-col items-center p-6 h-auto">
                          <Database className="h-8 w-8 mb-2" />
                          <span className="font-medium">Limpar Cache</span>
                          <span className="text-sm text-gray-500">Limpar cache do sistema</span>
                        </Button>
                        <Button variant="outline" className="flex flex-col items-center p-6 h-auto">
                          <FileText className="h-8 w-8 mb-2" />
                          <span className="font-medium">Gerar Relatório</span>
                          <span className="text-sm text-gray-500">Relatório completo do sistema</span>
                        </Button>
                        <Button variant="outline" className="flex flex-col items-center p-6 h-auto">
                          <RefreshCw className="h-8 w-8 mb-2" />
                          <span className="font-medium">Reiniciar Serviços</span>
                          <span className="text-sm text-gray-500">Reiniciar serviços do sistema</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Admin;