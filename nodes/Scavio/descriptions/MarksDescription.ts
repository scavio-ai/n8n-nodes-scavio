import type { INodeProperties } from 'n8n-workflow';
import { ctcBannerDescription } from './CtcBannerDescription';

// Mark's: 8 operations, 1 credit each, CAD; Language fr reads L'Equipeur on Search Products, Get
// List Page, Get Product, Get Brands and Get Categories. Shapes: CtcBannerDescription.ts.
const marks = ctcBannerDescription({
	id: 'marks',
	name: "Mark's",
	french: true,
	feedback: 'questions',
	exampleQuery: 'work boots',
	exampleCode: '75983776F',
	exampleList: '/en/cat/work-boots-shoes-DC3000008.html',
	exampleStore: '589',
	exampleSuggest: 'dakota',
	exampleBrand: 'Dakota Workpro Series',
});

export const marksOperations: INodeProperties[] = marks.operations;
export const marksFields: INodeProperties[] = marks.fields;
