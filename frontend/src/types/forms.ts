export type QuestionType =
	| "short answer"
	| "paragraph"
	| "date"
	| "multiple choice"
	| "dropdown"
	| "checkboxes";

export interface Question {
	id: number;
	form_id: number;
	name: string;
	choice_type: QuestionType;
	choices: string | null;
	is_required: boolean;
}

export interface FormSummary {
	id: number;
	name: string;
	slug: string;
	description: string | null;
	limit_one_response: boolean;
	creator_id: number;
}

export interface FormDetail extends FormSummary {
	allowed_domains: string[];
	questions: Question[];
}

export interface FormResponseAnswer {
	id: number;
	question_id: number;
	value: string | null;
	question?: Question;
}

export interface FormResponse {
	id: number;
	form_id: number;
	user_id: number;
	date: string | null;
	user?: {
		id: number;
		name: string;
		email: string;
	};
	answers?: FormResponseAnswer[];
}

export interface CreateFormPayload {
	name: string;
	slug: string;
	description?: string;
	allowed_domains?: string[];
	limit_one_response?: boolean;
}

export interface CreateQuestionPayload {
	name: string;
	choice_type: QuestionType;
	choices?: string[];
	is_required?: boolean;
}

export interface SubmitResponsePayload {
	answers: Array<{
		question_id: number;
		value: string | string[];
	}>;
}
