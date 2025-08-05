import { Injectable } from '@nestjs/common';


@Injectable()
export class SubjectsService {
  private subjects = [
    //Id Administracion de empresas 1 er semestre
          { id: 1, name: 'Fundamentos de mercadeo', credits: 3, semester: 1, programId: 1 },
          { id: 2, name: 'Fundamentos de administración', credits: 2, semester: 1, programId: 1 },
          { id: 3, name: 'Lógica para ciencias administrativas', credits: 2, semester: 1, programId: 1 },
          { id: 4, name: 'Contabilidad básica', credits: 2, semester: 1, programId: 1 },
          { id: 5, name: 'Fundamentos de economía', credits: 2, semester: 1, programId: 1 },
          { id: 6, name: 'Informática y convergencia tecnológica', credits: 2, semester: 1, programId: 1 },
          { id: 7, name: 'Habilidades comunicativas', credits: 2, semester: 1, programId: 1 },
      //Id Administracion de empresas 2do semestre
          { id: 8, name: 'Procesos administrivos', credits: 3, semester: 2, programId: 1 },
          { id: 9, name: 'Tecnologias aplicadas a la adminsitracion', credits: 2, semester: 2, programId: 1 },
          { id: 10, name: 'Costos y presupuestos', credits: 3, semester: 2, programId: 1 },
          { id: 11, name: 'Gestion por procesos', credits: 2, semester: 2, programId: 1 },
          { id: 12, name: 'Derecho laboral', credits: 2, semester: 2, programId: 1 },
          { id: 13, name: 'Estadistica descriptiva para ciencias Administrativas', credits: 2, semester: 2, programId: 1 },
          { id: 14, name: 'Electiva Complementaria 1: Coworking', credits: 2, semester: 2, programId: 1 },
      // Id adminstracion de empresas 3er semestre
          { id: 15, name: 'Legislacion Comercial', credits: 2, semester: 3, programId: 1 },
          { id: 16, name: 'Estadistica inferencial', credits: 2, semester: 3, programId: 1 },
          { id: 17, name: 'Procesos de la produccion y operaciones', credits: 3, semester: 3, programId: 1 },
          { id: 18, name: 'Electiva complementataria 1 Branding', credits: 2, semester: 3, programId: 1 },
          { id: 19, name: 'Procesos de capital Huamno', credits: 2, semester: 3, programId: 1 },
      // Id Administracion de empreas 4to semestre
          { id: 20, name: 'Desarrollo Humano', credits: 2, semester: 4, programId: 1 },
          { id: 21, name: 'Gestion de Capital Humano', credits: 2, semester: 4, programId: 1 },
          { id: 22, name: 'Ivestigacion de mercados', credits: 3, semester: 4, programId: 1 },
          { id: 23, name: 'Pesamiento Latinoamericano', credits: 2, semester: 4, programId: 1 },
          { id: 24, name: 'Planeacion Estrategica', credits: 3, semester: 4, programId: 1 },
          { id: 25, name: 'Razonamiento Cuantitativo', credits: 2, semester: 4, programId: 1 },
          { id: 26, name: 'Formacion ciudadana', credits: 2, semester: 4, programId: 1 },
      // Id Administracion de empresas 5to semestre
          { id: 27, name: 'Administracion de la produccion y Operacion', credits: 3, semester: 5, programId: 1 },
          { id: 28, name: 'Control Administrativo', credits: 2, semester: 5, programId: 1 },
          { id: 29, name: 'Marca Personal', credits: 2, semester: 5, programId: 1 },
          { id: 30, name: 'Matematca Financiera', credits: 2, semester: 5, programId: 1 },
      // Id Adiministracion de empresas 6to semestre
          { id: 31, name: 'Legislacion Tributaria y Aduanera', credits: 2, semester: 6, programId: 1 },
          { id: 32, name: 'Administracion Publica', credits: 2, semester: 6, programId: 1 },
          { id: 33, name: 'Algebra Lineal para Ciencias Administrativas', credits: 2, semester: 6, programId: 1 },
          { id: 34, name: 'Gestion De calidad', credits: 2, semester: 6, programId: 1 },
          { id: 35, name: 'Innovacion y Modelos Gerenciales', credits: 3, semester: 6, programId: 1 },
          { id: 36, name: 'Microeconomia', credits: 2, semester: 6, programId: 1 },
          { id: 37, name: 'Plan de Negocios Para Ciencias Administrativas', credits: 2, semester: 6, programId: 1 },
      // Id Administracion de empresas 7mo semestre
          { id: 38, name: 'Investigacion de Operaciones', credits: 2, semester: 7, programId: 1 },
          { id: 39, name: 'Macroeconomia', credits: 2, semester: 7, programId: 1 },
          { id: 40, name: 'Planeacion Prospectiva', credits: 3, semester: 7, programId: 1 },
          { id: 41, name: 'Redes Empresariales y Asociaciones', credits: 2, semester: 7, programId: 1 },
          { id: 42, name: 'Vision Financiera', credits: 2, semester: 7, programId: 1 },
          { id: 43, name: 'Habilidades Gerenciales', credits: 2, semester: 7, programId: 1 },
          { id: 44, name: 'Plan de Negocios Aplicado para Ciencias Administrativas', credits: 2, semester: 7, programId: 1 },
      // Id Adminitracion de empresas 8vo Semestre
          { id: 45, name: 'Gestion Logistica', credits: 2, semester: 8, programId: 1 },
          { id: 46, name: 'Juego Gerencial', credits: 3, semester: 8, programId: 1 },
          { id: 47, name: 'Responsabilidad social Empresarial', credits: 3, semester: 8, programId: 1 },
          { id: 48, name: 'Sistema Informacion Gerencial', credits: 2, semester: 8, programId: 1 },
      // Id Administracion de empresas 9veno semestre
          { id: 49, name: 'Etica del administrador', credits: 2, semester: 9, programId: 1 },
          { id: 50, name: 'Formulacion y Evaluacion de Proyectos', credits: 2, semester: 9, programId: 1 },
          { id: 51, name: 'Gerencia De Capital Intelectual', credits: 2, semester: 9, programId: 1 },
          { id: 52, name: 'Gerencia de la Produccion y Operaciones', credits: 2, semester: 9, programId: 1 },
          { id: 53, name: 'Gerencia de Mercadeo', credits: 2, semester: 9, programId: 1 },
          { id: 54, name: 'Gerencia Financiera', credits: 2, semester: 9, programId: 1 },
          { id: 55, name: 'Gestion Ambiental', credits: 2, semester: 9, programId: 1 },
          { id: 56, name: 'Marketing Digital', credits: 2, semester: 9, programId: 1 },
          { id: 57, name: 'Networking', credits: 2, semester: 9, programId: 1 },
      // fin id admin empresas noveno semestre

 
          

          

  ];

  findByProgram(programId: number) {
    return this.subjects.filter(s => s.programId === programId);
  }
}
