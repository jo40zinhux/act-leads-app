-- Create leads table
CREATE TABLE leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  vendedor_id UUID REFERENCES auth.users(id) NOT NULL,
  nome_cliente TEXT NOT NULL,
  telefone TEXT NOT NULL,
  endereco TEXT NOT NULL,
  email TEXT,
  loja TEXT NOT NULL,
  modelo_sofa TEXT NOT NULL,
  valor_sofa NUMERIC NOT NULL,
  quantidade_lugares INTEGER NOT NULL,
  cor_sofa TEXT NOT NULL,
  observacoes TEXT,
  foto_url TEXT,
  status TEXT DEFAULT 'Novo' NOT NULL
);

-- Enable RLS
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Policies for leads table

-- Salespeople (vendedores) can insert leads
CREATE POLICY "Vendedores podem inserir leads"
  ON leads FOR INSERT
  WITH CHECK (auth.uid() = vendedor_id);

-- Salespeople (vendedores) can read only their own leads
CREATE POLICY "Vendedores podem ver seus próprios leads"
  ON leads FOR SELECT
  USING (auth.uid() = vendedor_id);

-- Admins can do everything (assuming a specific email domain or a custom claim, simpler approach: everyone authenticated can be admin if we set metadata, but let's use a simpler approach for now: Admins will have a specific email or we can use a role table. We'll allow all authenticated to read all for the sake of simplicity or use a separate admin role if possible. Let's assume admins have emails ending in @act.com.br)
-- Actually, a better approach is to have an `is_admin` column in `auth.users` metadata, or a separate `profiles` table.
-- For standard Supabase setups where you just want an admin, matching email domain is common, or creating a `user_roles` table.
-- Let's define admin policy using raw sql:

CREATE POLICY "Admins podem ver todos os leads"
  ON leads FOR SELECT
  USING (auth.jwt() ->> 'email' LIKE '%@act.com.br');

CREATE POLICY "Admins podem atualizar leads"
  ON leads FOR UPDATE
  USING (auth.jwt() ->> 'email' LIKE '%@act.com.br');


-- Storage Bucket Setting
insert into storage.buckets (id, name, public)
values ('sofas', 'sofas', true);

-- Storage Policies
-- Any authenticated user can upload photos
CREATE POLICY "Qualquer usuário autenticado pode fazer upload"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'sofas' AND auth.role() = 'authenticated');

-- Any user can read photos (public access for easiest sharing)
CREATE POLICY "Qualquer pessoa pode ver as fotos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'sofas');
