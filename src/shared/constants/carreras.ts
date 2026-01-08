export const CARRERA_OPTIONS = [
  { value: 'BIOQUIMICA_FARMACIA', label: 'Bioquímica y Farmacia' },
  { value: 'CONTADURIA', label: 'Contaduría' },
  { value: 'DERECHO', label: 'Derecho' },
  { value: 'ENFERMERIA', label: 'Enfermería' },
  { value: 'FORESTAL', label: 'Forestal' },
  { value: 'FISIOTERAPIA_KINESIOLOGIA', label: 'Fisioterapia y Kinesiología' },
  { value: 'ING_SISTEMAS', label: 'Ingeniería de Sistemas' },
  { value: 'MEDICINA', label: 'Medicina' },
  { value: 'MERCADOTECNIA', label: 'Mercadotecnia' },
  { value: 'ODONTOLOGIA', label: 'Odontología' },
  { value: 'PROTESIS_DENTAL', label: 'Prótesis Dental' },
];

export const getCarreraLabel = (value?: string | null) => {
    if (!value) return 'No definida';
    const option = CARRERA_OPTIONS.find(opt => opt.value === value);
    return option ? option.label : value;
};
