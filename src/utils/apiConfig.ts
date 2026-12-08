import Cookies from "js-cookie";
import axios, { AxiosResponse, AxiosError } from "axios";
import getCookieData from "./getCookieData";
import { ApiResponse } from "@/src/container/ApiTypes";
// import { ApiResponse } from "@/container/ApiTypes";

// Define types for API call params
interface ApiRequestData {
  url: string;
  bodyData?: any;
}

const makeApiCall = async (
  method: "GET" | "POST" | "PUT" | "DELETE",
  data: ApiRequestData,
  content: "application/json" | "multipart/form-data" = "application/json",
): Promise<ApiResponse> => {
  try {
    let token: string | null = null;
    if (typeof window !== "undefined") {
      token = getCookieData<string>("PrioBankToken");
    }

    const headers: Record<string, string> = {
      "Content-Type": content,
      Accept: "application/json",
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    let body =
      content === "multipart/form-data"
        ? data.bodyData
        : JSON.stringify(data.bodyData);

    let response: AxiosResponse;

    // case "GET":
    // response = await axios.get(data?.url, {
    //   headers,
    // });

    switch (method) {
      case "GET":
        response = await axios.get(data?.url, {
          headers,
        });

        break;
      case "POST":
        response = await axios.post(data?.url, body, { headers });
        break;
      case "PUT":
        response = await axios.put(data?.url, body, { headers });
        break;
      case "DELETE":
        response = await axios.delete(data?.url, { headers });
        break;
      default:
        throw new Error("Invalid HTTP method");
    }

    if (response.data?.token) {
      Cookies.set("PrioBankToken", response.data.token);
    }

    return { status: response.status, data: response.data };
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      // Handle unauthorized access
      if (error.response?.status === 401) {
        Cookies.remove("PrioBankToken");
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      }
      throw error;
    } else {
      throw new Error("An unexpected error occurred");
    }
  }
};

// API Helper Functions
export const doGetApiCall = (data: ApiRequestData) => makeApiCall("GET", data);
export const doPostApiCall = (
  data: ApiRequestData,
  content: "application/json" | "multipart/form-data" = "application/json",
) => makeApiCall("POST", data, content);
export const doDeleteApiCall = (data: ApiRequestData) =>
  makeApiCall("DELETE", data);

/** GET a binary file (image, PDF) with the auth header; resolves to the raw Blob. */
export const doGetBlobApiCall = async (data: ApiRequestData) => {
  const token =
    typeof window !== "undefined" ? getCookieData<string>("PrioBankToken") : null;
  try {
    const response = await axios.get<Blob>(data.url, {
      responseType: "blob",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return { status: response.status, data: response.data };
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      Cookies.remove("PrioBankToken");
      if (typeof window !== "undefined") window.location.href = "/login";
    }
    throw error;
  }
};
export const doPutApiCall = (data: ApiRequestData) => makeApiCall("PUT", data);
