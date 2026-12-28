import type { INodeProperties } from 'n8n-workflow';
import { ctcBannerDescription } from './CtcBannerDescription';

// SportChek: 8 operations, 1 credit each, English only, CAD. Shapes: CtcBannerDescription.ts.
const sportchek = ctcBannerDescription({
	id: 'sportchek',
	name: 'SportChek',
	french: false,
	feedback: 'reviews',
	exampleQuery: 'winter jacket',
	exampleCode: '84166659F',
	exampleList: '/en/sale-clearance/clearance.html',
	exampleStore: '272',
	exampleSuggest: 'bauer',
	exampleBrand: 'BAUER',
});

export const sportchekOperations: INodeProperties[] = sportchek.operations;
export const sportchekFields: INodeProperties[] = sportchek.fields;
