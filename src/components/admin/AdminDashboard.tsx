import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Gift, 
  DollarSign, 
  Activity,
  Calendar,
  Clock,
  MapPin,
  Tag,
  BarChart3,
  PieChart,
  LineChart,
  Target,
  Award,
  Star,
  Eye,
  Heart,
  ShoppingCart,
  CreditCard
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const AdminDashboard = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const [loading, setLoading] = useState(false);

  // Dados simulados para demonstração
  const metrics = {
    totalUsers: 1247,
    activeUsers: 892,
    newUsers: 45,
    totalBenefits: 156,
    activeBenefits: 142,
    totalRedemptions: 3421,
    pendingRedemptions: 89,
    completedRedemptions: 3332,
    revenue: 45678.90,
    growthRate: 12.5,
    conversionRate: 8.2,
    avgSessionDuration: 12.5,
    bounceRate: 23.4
  };

  const topBenefits = [
    { id: 1, name: 'Desconto 30% Restaurantes', redemptions: 234, revenue: 12340, growth: 15.2 },
    { id: 2, name: '50% OFF Hotéis de Luxo', redemptions: 189, revenue: 9870, growth: 8.7 },
    { id: 3, name: 'Ingressos VIP Eventos', redemptions: 156, revenue: 6540, growth: 22.1 },
    { id: 4, name: 'Cashback 20% Compras', redemptions: 134, revenue: 5430, growth: 12.3 },
    { id: 5, name: 'Spa e Bem-estar Premium', redemptions: 98, revenue: 4320, growth: 18.9 }
  ];

  const userActivity = [
    { hour: '00:00', users: 45, redemptions: 12 },
    { hour: '04:00', users: 23, redemptions: 8 },
    { hour: '08:00', users: 156, redemptions: 45 },
    { hour: '12:00', users: 234, redemptions: 67 },
    { hour: '16:00', users: 198, redemptions: 54 },
    { hour: '20:00', users: 167, redemptions: 43 }
  ];

  const recentRedemptions = [
    { id: 1, user: 'João Silva', benefit: 'Desconto Restaurante', amount: 89.90, status: 'completed', time: '2 min atrás' },
    { id: 2, user: 'Maria Santos', benefit: 'Hotel de Luxo', amount: 450.00, status: 'pending', time: '5 min atrás' },
    { id: 3, user: 'Pedro Costa', benefit: 'Ingresso VIP', amount: 120.00, status: 'completed', time: '8 min atrás' },
    { id: 4, user: 'Ana Oliveira', benefit: 'Spa Premium', amount: 180.00, status: 'pending', time: '12 min atrás' },
    { id: 5, user: 'Carlos Lima', benefit: 'Cashback Compras', amount: 45.50, status: 'completed', time: '15 min atrás' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getGrowthIcon = (growth: number) => {
    return growth > 0 ? <TrendingUp className="h-4 w-4 text-green-600" /> : <TrendingDown className="h-4 w-4 text-red-600" />;
  };

  return (
    <div className="space-y-6">
      {/* Filtros e Controles */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-2xl font-bold">Dashboard Analytics</h2>
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            Tempo Real
          </Badge>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">Últimas 24h</SelectItem>
              <SelectItem value="7d">Últimos 7 dias</SelectItem>
              <SelectItem value="30d">Últimos 30 dias</SelectItem>
              <SelectItem value="90d">Últimos 90 dias</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Métricas Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuários Ativos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.activeUsers.toLocaleString()}</div>
            <div className="flex items-center space-x-2">
              {getGrowthIcon(metrics.growthRate)}
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+{metrics.growthRate}%</span> vs período anterior
              </p>
            </div>
            <Progress value={75} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {Math.round((metrics.activeUsers / metrics.totalUsers) * 100)}% do total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Conversão</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.conversionRate}%</div>
            <div className="flex items-center space-x-2">
              {getGrowthIcon(2.1)}
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+2.1%</span> vs período anterior
              </p>
            </div>
            <Progress value={metrics.conversionRate} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {metrics.totalRedemptions} resgates realizados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ {metrics.revenue.toLocaleString()}</div>
            <div className="flex items-center space-x-2">
              {getGrowthIcon(8.2)}
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+8.2%</span> vs período anterior
              </p>
            </div>
            <Progress value={85} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              Meta: R$ 50.000
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tempo Médio Sessão</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.avgSessionDuration} min</div>
            <div className="flex items-center space-x-2">
              {getGrowthIcon(-1.2)}
              <p className="text-xs text-muted-foreground">
                <span className="text-red-600">-1.2%</span> vs período anterior
              </p>
            </div>
            <Progress value={65} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              Taxa de rejeição: {metrics.bounceRate}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos e Análises */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Atividade por Hora */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="h-5 w-5 mr-2" />
              Atividade por Hora
            </CardTitle>
            <CardDescription>
              Usuários ativos e resgates por hora do dia
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {userActivity.map((activity, index) => (
                <div key={index} className="flex items-center space-x-4">
                  <div className="w-16 text-sm text-gray-600">{activity.hour}</div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-sm font-medium">{activity.users} usuários</span>
                    </div>
                    <div className="flex items-center space-x-2 mt-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-gray-600">{activity.redemptions} resgates</span>
                    </div>
                  </div>
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ width: `${(activity.users / 250) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Benefícios Mais Populares */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Star className="h-5 w-5 mr-2" />
              Top Benefícios
            </CardTitle>
            <CardDescription>
              Benefícios mais resgatados
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topBenefits.slice(0, 5).map((benefit, index) => (
                <div key={benefit.id} className="flex items-center space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-bold text-primary">{index + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {benefit.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {benefit.redemptions} resgates • R$ {benefit.revenue.toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-1">
                    {getGrowthIcon(benefit.growth)}
                    <span className="text-xs text-gray-600">{benefit.growth}%</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabelas Detalhadas */}
      <Tabs defaultValue="redemptions" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="redemptions">Resgates Recentes</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="redemptions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Resgates Recentes</CardTitle>
              <CardDescription>
                Últimos resgates realizados no sistema
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuário</TableHead>
                    <TableHead>Benefício</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Tempo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentRedemptions.map((redemption) => (
                    <TableRow key={redemption.id}>
                      <TableCell className="font-medium">{redemption.user}</TableCell>
                      <TableCell>{redemption.benefit}</TableCell>
                      <TableCell>R$ {redemption.amount.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(redemption.status)}>
                          {redemption.status === 'completed' ? 'Concluído' : 
                           redemption.status === 'pending' ? 'Pendente' : 'Cancelado'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-gray-500">{redemption.time}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Métricas de Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Taxa de Conversão</span>
                  <span className="text-sm font-bold text-green-600">{metrics.conversionRate}%</span>
                </div>
                <Progress value={metrics.conversionRate} />
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Usuários Ativos</span>
                  <span className="text-sm font-bold">{metrics.activeUsers}</span>
                </div>
                <Progress value={(metrics.activeUsers / metrics.totalUsers) * 100} />
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Resgates Pendentes</span>
                  <span className="text-sm font-bold text-yellow-600">{metrics.pendingRedemptions}</span>
                </div>
                <Progress value={(metrics.pendingRedemptions / metrics.totalRedemptions) * 100} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Distribuição por Categoria</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span className="text-sm">Gastronomia</span>
                  </div>
                  <span className="text-sm font-bold">45%</span>
                </div>
                <Progress value={45} />
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm">Viagem</span>
                  </div>
                  <span className="text-sm font-bold">28%</span>
                </div>
                <Progress value={28} />
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm">Entretenimento</span>
                  </div>
                  <span className="text-sm font-bold">27%</span>
                </div>
                <Progress value={27} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
                  Crescimento
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">+{metrics.growthRate}%</div>
                <p className="text-sm text-gray-600 mt-2">
                  Crescimento de usuários ativos no período selecionado
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2 text-blue-600" />
                  Conversão
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">{metrics.conversionRate}%</div>
                <p className="text-sm text-gray-600 mt-2">
                  Taxa de conversão de visitantes em resgates
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Award className="h-5 w-5 mr-2 text-purple-600" />
                  Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">A+</div>
                <p className="text-sm text-gray-600 mt-2">
                  Classificação geral do sistema
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDashboard;