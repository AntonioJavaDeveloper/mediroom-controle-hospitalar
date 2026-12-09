
-- Tabela: recursos_hospitalares
-- Foi colocado uuid por questão de segurança
CREATE TABLE recursos_hospitalares (
    id SERIAL PRIMARY KEY,
    uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    nome VARCHAR(50) NOT NULL,
    patrimonio VARCHAR(20) NOT NULL UNIQUE,
    disponivel BOOLEAN NOT NULL DEFAULT TRUE
);

-- Tabela: responsavel

CREATE TABLE responsavel (
    id SERIAL PRIMARY KEY,
    uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    nome VARCHAR(50) NOT NULL,
    credenciais VARCHAR(10) NOT NULL UNIQUE,
    setor VARCHAR(50) NOT NULL
);

-- Tabela: reservas
CREATE TABLE reservas (
    id SERIAL PRIMARY KEY,
    uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    recurso_id INTEGER NOT NULL,
    responsavel_id INTEGER NOT NULL,
    procedimento VARCHAR(30) NOT NULL,
    data_retirada TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_devolucao TIMESTAMPTZ,
    CONSTRAINT fk_reservas_recurso
        FOREIGN KEY (recurso_id)
        REFERENCES recursos_hospitalares(id),

    CONSTRAINT fk_reservas_responsavel
        FOREIGN KEY (responsavel_id)
        REFERENCES responsavel(id),

-- Visa impedir data_devolucao venha antes da data_retirada
    CONSTRAINT chk_data_devolucao
        CHECK (
            data_devolucao IS NULL
            OR data_devolucao >= data_retirada
        )
);


-- Índices de para garantir consistência do BD
-- Impede que tenha na tabela reservas para um mesmo
-- recurso_id duas data_devolucao setadas como null
CREATE UNIQUE INDEX idx_reservas_recurso_ativo
ON reservas (recurso_id)
WHERE data_devolucao IS NULL;
