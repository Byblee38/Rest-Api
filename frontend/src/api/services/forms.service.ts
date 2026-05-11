import api from "../axios";
import type {
  CreateFormPayload,
  CreateQuestionPayload,
  FormDetail,
  FormResponse,
  FormSummary,
  Question,
  SubmitResponsePayload,
} from "../../types/forms";

export const getFormsService = async (): Promise<{
  message: string;
  forms: FormSummary[];
}> => {
  const response = await api.get("/v1/forms");
  return response.data;
};

export const createFormService = async (
  payload: CreateFormPayload,
): Promise<{
  message: string;
  form: FormSummary;
}> => {
  const response = await api.post("/v1/forms", payload);
  return response.data;
};

export const getFormDetailService = async (
  slug: string,
): Promise<{
  message: string;
  form: FormDetail;
}> => {
  const response = await api.get(`/v1/forms/${slug}`);
  return response.data;
};

export const addQuestionService = async (
  slug: string,
  payload: CreateQuestionPayload,
): Promise<{
  message: string;
  question: Question;
}> => {
  const response = await api.post(`/v1/forms/${slug}/questions`, payload);
  return response.data;
};

export const deleteQuestionService = async (
  slug: string,
  questionId: number,
): Promise<{ message: string }> => {
  const response = await api.delete(`/v1/forms/${slug}/questions/${questionId}`);
  return response.data;
};

export const submitResponseService = async (
  slug: string,
  payload: SubmitResponsePayload,
): Promise<{ message: string }> => {
  const response = await api.post(`/v1/forms/${slug}/responses`, payload);
  return response.data;
};

export const getResponsesService = async (
  slug: string,
): Promise<{
  message: string;
  responses: FormResponse[];
}> => {
  const response = await api.get(`/v1/forms/${slug}/responses`);
  return response.data;
};
