-- messages table
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  author text null,
  status text not null default 'draft', -- enum: draft|published|archived
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

  insert into messages(title, body, author, status) values ('Convite', 'Oi, tudo bem? queria saber se você pode sair com a gente no sábado??	', 'Carol', 'published');
    insert into messages(title, body, author, status) values ('Recado', 'Olá, preciso falar de um assunto com você, quando estiver disponível me ligue	', 'Halter', 'archived');
      insert into messages(title, body, author, status) values ('Aviso', 'Bom dia! Viemos informa-lo que após o próximo domingo nossa assinatura irá aumentar o valor mensal! Confira mais em...	', 'Operadora Claro	', 'draft');
-- trigger to update updated_at
create function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_set_updated_at
before update on messages
for each row execute procedure set_updated_at();