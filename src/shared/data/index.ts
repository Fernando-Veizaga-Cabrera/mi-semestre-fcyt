import { groupsInformatica } from './groups-informatica';
import { groupsSistemas } from './groups-sistemas';

export { careers } from './careers';
export { groupsInformatica, groupsSistemas };
export { subjects } from './subjects';
export { teachers } from './teachers';

export const groups = [...groupsSistemas, ...groupsInformatica];
