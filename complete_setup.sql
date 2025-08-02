-- =====================================================
-- CONFIGURAÇÃO COMPLETA DO SISTEMA AURORA CLUB
-- Execute este script no SQL Editor do Supabase
-- =====================================================

-- 1. CRIAR ENUMS
-- =====================================================
DO $$ BEGIN
    CREATE TYPE public.user_plan AS ENUM ('basic', 'vip');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.benefit_category AS ENUM ('gastronomia', 'viagem', 'entretenimento', 'compras', 'beleza', 'tecnologia', 'esportes', 'educacao');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.redemption_status AS ENUM ('pending', 'completed', 'expired', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. CRIAR TABELAS
-- =====================================================

-- Tabela de perfis de usuário
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  plan user_plan NOT NULL DEFAULT 'basic',
  avatar_url TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de benefícios
CREATE TABLE IF NOT EXISTS public.benefits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category benefit_category NOT NULL,
  image_url TEXT,
  link TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  plan_required user_plan NOT NULL DEFAULT 'basic',
  discount_percentage INTEGER DEFAULT 0,
  original_price DECIMAL(10,2),
  partner_name TEXT,
  terms_conditions TEXT,
  valid_until TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de resgates
CREATE TABLE IF NOT EXISTS public.redemptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  benefit_id UUID NOT NULL REFERENCES public.benefits(id) ON DELETE CASCADE,
  status redemption_status NOT NULL DEFAULT 'pending',
  redeemed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  used_at TIMESTAMP WITH TIME ZONE,
  expiry_date TIMESTAMP WITH TIME ZONE,
  redemption_code TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de roles de usuário
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- 3. HABILITAR ROW LEVEL SECURITY
-- =====================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.benefits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 4. CRIAR FUNÇÕES
-- =====================================================

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- Função para verificar roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Função para obter role do usuário
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT role
  FROM public.user_roles
  WHERE user_id = _user_id
  ORDER BY 
    CASE role
      WHEN 'admin' THEN 1
      WHEN 'moderator' THEN 2
      WHEN 'user' THEN 3
    END
  LIMIT 1
$$;

-- Função para auto-confirmar email (desenvolvimento)
CREATE OR REPLACE FUNCTION public.auto_confirm_email()
RETURNS TRIGGER AS $$
BEGIN
    NEW.email_confirmed_at = NOW();
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- Função para criar perfil de novo usuário
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    -- Apenas criar perfil se não existir
    IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE user_id = NEW.id) THEN
        INSERT INTO public.profiles (user_id, name, plan)
        VALUES (
            NEW.id,
            COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
            'basic'
        );
    END IF;
    
    -- Atribuir role padrão de usuário
    IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = NEW.id) THEN
        INSERT INTO public.user_roles (user_id, role)
        VALUES (NEW.id, 'user');
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- Função para adicionar role a um usuário
CREATE OR REPLACE FUNCTION public.add_user_role(
    _user_id UUID,
    _role app_role
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Verificar se o usuário atual é admin
    IF NOT public.has_role(auth.uid(), 'admin') THEN
        RAISE EXCEPTION 'Apenas administradores podem gerenciar roles';
    END IF;
    
    -- Verificar se o usuário existe
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = _user_id) THEN
        RAISE EXCEPTION 'Usuário não encontrado';
    END IF;
    
    -- Inserir role (ignora se já existir devido à constraint UNIQUE)
    INSERT INTO public.user_roles (user_id, role)
    VALUES (_user_id, _role)
    ON CONFLICT (user_id, role) DO NOTHING;
    
    RETURN TRUE;
END;
$$;

-- Função para remover role de um usuário
CREATE OR REPLACE FUNCTION public.remove_user_role(
    _user_id UUID,
    _role app_role
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Verificar se o usuário atual é admin
    IF NOT public.has_role(auth.uid(), 'admin') THEN
        RAISE EXCEPTION 'Apenas administradores podem gerenciar roles';
    END IF;
    
    -- Verificar se o usuário existe
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = _user_id) THEN
        RAISE EXCEPTION 'Usuário não encontrado';
    END IF;
    
    -- Não permitir remover o último role de usuário
    IF _role = 'user' AND (
        SELECT COUNT(*) FROM public.user_roles WHERE user_id = _user_id
    ) = 1 THEN
        RAISE EXCEPTION 'Não é possível remover o último role de usuário';
    END IF;
    
    -- Remover role
    DELETE FROM public.user_roles 
    WHERE user_id = _user_id AND role = _role;
    
    RETURN TRUE;
END;
$$;

-- Função para listar todos os usuários com seus roles
CREATE OR REPLACE FUNCTION public.get_users_with_roles()
RETURNS TABLE (
    user_id UUID,
    email TEXT,
    name TEXT,
    roles TEXT[],
    created_at TIMESTAMP WITH TIME ZONE,
    last_sign_in TIMESTAMP WITH TIME ZONE
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Verificar se o usuário atual é admin
    IF NOT public.has_role(auth.uid(), 'admin') THEN
        RAISE EXCEPTION 'Apenas administradores podem visualizar usuários';
    END IF;
    
    RETURN QUERY
    SELECT 
        u.id as user_id,
        u.email,
        COALESCE(p.name, u.email) as name,
        ARRAY_AGG(ur.role) as roles,
        u.created_at,
        u.last_sign_in_at
    FROM auth.users u
    LEFT JOIN public.profiles p ON u.id = p.user_id
    LEFT JOIN public.user_roles ur ON u.id = ur.user_id
    GROUP BY u.id, u.email, p.name, u.created_at, u.last_sign_in_at
    ORDER BY u.created_at DESC;
END;
$$;

-- Função para obter roles de um usuário específico
CREATE OR REPLACE FUNCTION public.get_user_roles(_user_id UUID)
RETURNS TABLE (
    role app_role,
    created_at TIMESTAMP WITH TIME ZONE
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Verificar se o usuário atual é admin ou o próprio usuário
    IF NOT (public.has_role(auth.uid(), 'admin') OR auth.uid() = _user_id) THEN
        RAISE EXCEPTION 'Acesso negado';
    END IF;
    
    RETURN QUERY
    SELECT ur.role, ur.created_at
    FROM public.user_roles ur
    WHERE ur.user_id = _user_id
    ORDER BY 
        CASE ur.role
            WHEN 'admin' THEN 1
            WHEN 'moderator' THEN 2
            WHEN 'user' THEN 3
        END;
END;
$$;

-- Função para verificar se usuário tem múltiplos roles
CREATE OR REPLACE FUNCTION public.has_any_role(_user_id UUID, _roles app_role[])
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = ANY(_roles)
  )
$$;

-- Função para promover usuário a admin
CREATE OR REPLACE FUNCTION public.promote_to_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Verificar se o usuário atual é admin
    IF NOT public.has_role(auth.uid(), 'admin') THEN
        RAISE EXCEPTION 'Apenas administradores podem promover usuários';
    END IF;
    
    -- Adicionar role de admin
    PERFORM public.add_user_role(_user_id, 'admin');
    
    RETURN TRUE;
END;
$$;

-- Função para rebaixar admin
CREATE OR REPLACE FUNCTION public.demote_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Verificar se o usuário atual é admin
    IF NOT public.has_role(auth.uid(), 'admin') THEN
        RAISE EXCEPTION 'Apenas administradores podem rebaixar usuários';
    END IF;
    
    -- Não permitir rebaixar a si mesmo
    IF auth.uid() = _user_id THEN
        RAISE EXCEPTION 'Não é possível rebaixar a si mesmo';
    END IF;
    
    -- Remover role de admin
    PERFORM public.remove_user_role(_user_id, 'admin');
    
    RETURN TRUE;
END;
$$;

-- 5. CRIAR TRIGGERS
-- =====================================================

-- Triggers para updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_benefits_updated_at ON public.benefits;
CREATE TRIGGER update_benefits_updated_at
    BEFORE UPDATE ON public.benefits
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_redemptions_updated_at ON public.redemptions;
CREATE TRIGGER update_redemptions_updated_at
    BEFORE UPDATE ON public.redemptions
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_roles_updated_at ON public.user_roles;
CREATE TRIGGER update_user_roles_updated_at
    BEFORE UPDATE ON public.user_roles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Triggers para autenticação
DROP TRIGGER IF EXISTS auto_confirm_email_trigger ON auth.users;
CREATE TRIGGER auto_confirm_email_trigger
    BEFORE INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.auto_confirm_email();

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- 6. CRIAR POLÍTICAS DE SEGURANÇA (RLS)
-- =====================================================

-- Políticas para profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
ON public.profiles
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;
CREATE POLICY "Admins can update all profiles"
ON public.profiles
FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

-- Políticas para benefits
DROP POLICY IF EXISTS "Anyone can view active benefits" ON public.benefits;
CREATE POLICY "Anyone can view active benefits" 
ON public.benefits 
FOR SELECT 
USING (is_active = true);

DROP POLICY IF EXISTS "Authenticated users can view all benefits" ON public.benefits;
CREATE POLICY "Authenticated users can view all benefits" 
ON public.benefits 
FOR SELECT 
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Admins can manage all benefits" ON public.benefits;
CREATE POLICY "Admins can manage all benefits"
ON public.benefits
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Políticas para redemptions
DROP POLICY IF EXISTS "Users can view their own redemptions" ON public.redemptions;
CREATE POLICY "Users can view their own redemptions" 
ON public.redemptions 
FOR SELECT 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own redemptions" ON public.redemptions;
CREATE POLICY "Users can create their own redemptions" 
ON public.redemptions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own redemptions" ON public.redemptions;
CREATE POLICY "Users can update their own redemptions" 
ON public.redemptions 
FOR UPDATE 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can view all redemptions" ON public.redemptions;
CREATE POLICY "Admins can view all redemptions"
ON public.redemptions
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can manage all redemptions" ON public.redemptions;
CREATE POLICY "Admins can manage all redemptions"
ON public.redemptions
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Políticas para user_roles
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;
CREATE POLICY "Admins can view all roles"
ON public.user_roles
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can manage all roles" ON public.user_roles;
CREATE POLICY "Admins can manage all roles"
ON public.user_roles
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- 7. INSERIR DADOS INICIAIS
-- =====================================================

-- Benefícios de exemplo (apenas se não existirem)
INSERT INTO public.benefits (title, description, category, image_url, plan_required, discount_percentage, partner_name, terms_conditions) 
SELECT * FROM (VALUES
    ('Desconto 30% em Restaurantes Premium', 'Descontos exclusivos em mais de 500 restaurantes parceiros nas principais capitais', 'gastronomia', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400', 'basic', 30, 'Rede Gastronômica Premium', 'Válido de segunda a quinta-feira. Não cumulativo com outras promoções.'),
    ('50% OFF em Hotéis de Luxo', 'Hospedagem com desconto em resorts e hotéis 5 estrelas', 'viagem', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400', 'vip', 50, 'Luxury Hotels Network', 'Sujeito à disponibilidade. Reserva com 48h de antecedência.'),
    ('Ingressos VIP para Eventos', 'Acesso antecipado e descontos em shows, teatro e eventos culturais', 'entretenimento', 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400', 'vip', 25, 'Entertainment Plus', 'Quantidade limitada por evento.'),
    ('Cashback 20% em Compras Online', 'Cashback em milhares de lojas online parceiras', 'compras', 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400', 'basic', 20, 'ShopBack Brasil', 'Cashback creditado em até 30 dias.'),
    ('Spa e Bem-estar Premium', 'Tratamentos exclusivos com desconto em spas de luxo', 'beleza', 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400', 'vip', 40, 'Wellness Network', 'Agendamento sujeito à disponibilidade.'),
    ('Gadgets e Eletrônicos com Desconto', 'Descontos especiais em tecnologia e eletrônicos', 'tecnologia', 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=400', 'basic', 15, 'TechZone', 'Garantia estendida inclusa.'),
    ('Aulas de Esporte Premium', 'Aulas particulares com profissionais certificados', 'esportes', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400', 'vip', 35, 'Sports Academy', 'Agendamento com 24h de antecedência.'),
    ('Cursos Online com Desconto', 'Acesso a plataformas de educação com desconto exclusivo', 'educacao', 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400', 'basic', 25, 'EduTech Partners', 'Certificados inclusos.')
) AS v(title, description, category, image_url, plan_required, discount_percentage, partner_name, terms_conditions)
WHERE NOT EXISTS (SELECT 1 FROM public.benefits WHERE title = v.title);

-- 8. CRIAR ÍNDICES PARA PERFORMANCE
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_benefits_category ON public.benefits(category);
CREATE INDEX IF NOT EXISTS idx_benefits_plan_required ON public.benefits(plan_required);
CREATE INDEX IF NOT EXISTS idx_benefits_is_active ON public.benefits(is_active);
CREATE INDEX IF NOT EXISTS idx_redemptions_user_id ON public.redemptions(user_id);
CREATE INDEX IF NOT EXISTS idx_redemptions_benefit_id ON public.redemptions(benefit_id);
CREATE INDEX IF NOT EXISTS idx_redemptions_status ON public.redemptions(status);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON public.user_roles(role);

-- 9. CONFIRMAR EMAILS EXISTENTES (DESENVOLVIMENTO)
-- =====================================================
UPDATE auth.users 
SET email_confirmed_at = NOW(), 
    updated_at = NOW() 
WHERE email_confirmed_at IS NULL;

-- 10. CRIAR PRIMEIRO ADMINISTRADOR
-- =====================================================

-- Promover o usuário mais recente a administrador (se não houver nenhum admin)
INSERT INTO public.user_roles (user_id, role)
SELECT u.id, 'admin'
FROM auth.users u
WHERE NOT EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.role = 'admin'
)
AND u.id = (
    SELECT id FROM auth.users 
    ORDER BY created_at DESC 
    LIMIT 1
)
ON CONFLICT (user_id, role) DO NOTHING;

-- 11. CONCEDER PERMISSÕES PARA AS FUNÇÕES
-- =====================================================
GRANT EXECUTE ON FUNCTION public.add_user_role(UUID, app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.remove_user_role(UUID, app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_users_with_roles() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_roles(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_any_role(UUID, app_role[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.promote_to_admin(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.demote_admin(UUID) TO authenticated;

-- =====================================================
-- CONFIGURAÇÃO CONCLUÍDA COM SUCESSO!
-- =====================================================

-- Verificar se tudo foi criado corretamente
SELECT 'Tabelas criadas:' as status, COUNT(*) as count FROM information_schema.tables WHERE table_schema = 'public' AND table_name IN ('profiles', 'benefits', 'redemptions', 'user_roles')
UNION ALL
SELECT 'Funções criadas:', COUNT(*) FROM information_schema.routines WHERE routine_schema = 'public' AND routine_name IN ('add_user_role', 'remove_user_role', 'get_users_with_roles', 'get_user_roles', 'has_any_role', 'promote_to_admin', 'demote_admin')
UNION ALL
SELECT 'Benefícios inseridos:', COUNT(*) FROM public.benefits
UNION ALL
SELECT 'Administradores:', COUNT(*) FROM public.user_roles WHERE role = 'admin'; 