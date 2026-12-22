import type { Person } from "@/types/domain";
import { daysFromNow, minutesAgo } from "./_time";

// Dados sintéticos. CPFs fictícios.
export const peopleMock: Person[] = [
  { id: "p_01", name: "João Silva", cpf: "123.456.789-01", matricula: "OP1234", company: "EMAP", type: "funcionario", jobRoleId: "r_patio", qrCode: "COL-0457", status: "ativo", validUntil: daysFromNow(240), hue: 210, lastPassageAt: minutesAgo(2) },
  { id: "p_02", name: "Ana Ribeiro", cpf: "234.567.890-12", matricula: "OG2201", company: "EMAP", type: "funcionario", jobRoleId: "r_guindaste", qrCode: "COL-0112", status: "ativo", validUntil: daysFromNow(300), hue: 330, lastPassageAt: minutesAgo(1) },
  { id: "p_03", name: "Luís Martins", cpf: "345.678.901-23", matricula: "OP1388", company: "EMAP", type: "funcionario", jobRoleId: "r_patio", qrCode: "COL-0388", status: "ativo", validUntil: daysFromNow(120), hue: 40, lastPassageAt: minutesAgo(24) },
  { id: "p_04", name: "Marcos Nogueira", cpf: "456.789.012-34", matricula: "VG0311", company: "Prosegur", type: "terceiro", jobRoleId: "r_vigilante", qrCode: "COL-0311", status: "ativo", validUntil: daysFromNow(90), hue: 150, lastPassageAt: minutesAgo(48) },
  { id: "p_05", name: "Carla Souza", cpf: "567.890.123-45", matricula: "MN0520", company: "Engemar", type: "terceiro", jobRoleId: "r_manut", qrCode: "COL-0520", status: "ativo", validUntil: daysFromNow(60), hue: 270, lastPassageAt: minutesAgo(6) },
  { id: "p_06", name: "Rafael Costa", cpf: "678.901.234-56", matricula: "OG2245", company: "EMAP", type: "funcionario", jobRoleId: "r_guindaste", qrCode: "COL-0245", status: "ativo", validUntil: daysFromNow(400), hue: 190, lastPassageAt: minutesAgo(9) },
  { id: "p_07", name: "Patrícia Lima", cpf: "789.012.345-67", matricula: "AD0907", company: "EMAP", type: "funcionario", jobRoleId: "r_adm", qrCode: "COL-0907", status: "ativo", validUntil: daysFromNow(500), hue: 10, lastPassageAt: minutesAgo(33) },
  { id: "p_08", name: "Marta Albuquerque", cpf: "890.123.456-78", matricula: "VS0008", company: "Vale", type: "visitante", jobRoleId: "r_visit", qrCode: "VIS-0008", status: "ativo", validUntil: daysFromNow(1), hue: 95, lastPassageAt: null },
  { id: "p_09", name: "Diego Ferreira", cpf: "901.234.567-89", matricula: "OP1410", company: "EMAP", type: "funcionario", jobRoleId: "r_patio", qrCode: "COL-0410", status: "bloqueado", validUntil: daysFromNow(30), hue: 0, lastPassageAt: minutesAgo(4320) },
  { id: "p_10", name: "Beatriz Santos", cpf: "012.345.678-90", matricula: "MN0533", company: "Engemar", type: "terceiro", jobRoleId: "r_manut", qrCode: "COL-0533", status: "ativo", validUntil: daysFromNow(45), hue: 300, lastPassageAt: minutesAgo(15) },
  { id: "p_11", name: "Thiago Moreira", cpf: "111.222.333-44", matricula: "VG0350", company: "Prosegur", type: "terceiro", jobRoleId: "r_vigilante", qrCode: "COL-0350", status: "ativo", validUntil: daysFromNow(90), hue: 170, lastPassageAt: minutesAgo(3) },
  { id: "p_12", name: "Fernanda Araújo", cpf: "222.333.444-55", matricula: "AD0915", company: "EMAP", type: "funcionario", jobRoleId: "r_adm", qrCode: "COL-0915", status: "ativo", validUntil: daysFromNow(365), hue: 230, lastPassageAt: minutesAgo(70) },
];
