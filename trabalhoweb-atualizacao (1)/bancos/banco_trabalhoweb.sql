CREATE DATABASE IF NOT EXISTS trabalhoweb
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE trabalhoweb;

CREATE TABLE IF NOT EXISTS banco_users (
  id_usuario INT PRIMARY KEY AUTO_INCREMENT,
  nome       VARCHAR(100) NOT NULL UNIQUE,
  email      VARCHAR(150) NOT NULL UNIQUE,
  senha      VARCHAR(255) NOT NULL,
  nivel      VARCHAR(20)  NOT NULL DEFAULT 'usuario'
);

CREATE TABLE IF NOT EXISTS banco_vol (
  volId   BIGINT PRIMARY KEY AUTO_INCREMENT,
  nomeVol VARCHAR(100) NOT NULL,
  dispVol VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS banco_gatos (
  id_gatos   INT PRIMARY KEY AUTO_INCREMENT,
  nome       VARCHAR(100) NOT NULL,
  descr      VARCHAR(255) NOT NULL,
  data_cgd   DATE         NOT NULL,
  histMedico VARCHAR(255) NOT NULL,
  dispo      TINYINT(1)   NOT NULL DEFAULT 1,
  img        VARCHAR(500) NOT NULL
);

INSERT INTO banco_gatos (nome, descr, data_cgd, histMedico, dispo, img) VALUES
('Frajola',  'Macho. Preto e branco. Dorminhoco.',  '2026-08-04', 'Saudável', 1, 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=300'),
('Mingau',   'Fêmea. Laranja. Bem ativa.',          '2026-01-08', 'Doente',   0, 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?q=80&w=300'),
('Ferrugem', 'Macho. Preto e laranja. Brincalhão.', '2026-10-16', 'Doente',   1, 'https://super.abril.com.br/wp-content/uploads/2024/12/0311-gatos-layout_site2.jpg?quality=70&strip=info&w=1024&crop=1'),
('Floco',    'Macho. Branco. Bem ativo.',           '2026-09-07', 'Doente',   0, 'https://cdn.pixabay.com/photo/2014/11/30/14/11/cat-551554_1280.jpg'),
('Bel',      'Fêmea. Branca com manchas. Calma.',   '2026-11-11', 'Saudável', 1, 'https://s2-oglobo.glbimg.com/YnzdWBKLCydHE3YSONeGYWsbXPU=/0x0:1280x869/888x0/smart/filters:strip_icc()/i.s3.glbimg.com/v1/AUTH_da025474c0c44edd99332dddb09cabe8/internal_photos/bs/2024/V/O/TUDXePQSODbVWroEkVhw/cats-8096304-1280.jpg');

CREATE TABLE IF NOT EXISTS banco_adocoes (
  id_adocao   INT PRIMARY KEY AUTO_INCREMENT,
  id_gatos    INT NOT NULL UNIQUE,
  id_usuario  INT NOT NULL,
  telefone    VARCHAR(11) NOT NULL,
  data_adocao DATE NOT NULL DEFAULT (CURRENT_DATE),
  CONSTRAINT fk_adocao_gato    FOREIGN KEY (id_gatos)   REFERENCES banco_gatos(id_gatos)   ON DELETE RESTRICT,
  CONSTRAINT fk_adocao_usuario FOREIGN KEY (id_usuario) REFERENCES banco_users(id_usuario) ON DELETE RESTRICT
);
