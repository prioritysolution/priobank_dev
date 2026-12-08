"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type SpecimenStatus = "idle" | "loading" | "loaded" | "empty" | "error";

export type SpecimenState = {
  status: SpecimenStatus;
  url: string;
};

type SpecimenFetcher = (
  accountNo: string,
) => Promise<{ status: number; data: Blob }>;

const idleSpecimen: SpecimenState = { status: "idle", url: "" };

/** `Has_Specimen`-style flags that explicitly say "no specimen on file". */
export const isNoSpecimenFlag = (value: unknown) =>
  value === false || value === 0 || value === "0" || value === "N";

/**
 * Loads an auth-protected specimen image as an object URL. Stale responses are
 * ignored and object URLs are revoked when replaced or on unmount.
 */
export const useSpecimenImage = (fetcher: SpecimenFetcher) => {
  const [specimen, setSpecimen] = useState<SpecimenState>(idleSpecimen);
  const urlRef = useRef("");
  const requestRef = useRef(0);
  const lastAccountRef = useRef("");

  const setState = useCallback((next: SpecimenState) => {
    if (urlRef.current && urlRef.current !== next.url) {
      URL.revokeObjectURL(urlRef.current);
    }
    urlRef.current = next.url;
    setSpecimen(next);
  }, []);

  const clearSpecimen = useCallback(() => {
    requestRef.current += 1;
    lastAccountRef.current = "";
    setState(idleSpecimen);
  }, [setState]);

  const markNoSpecimen = useCallback(() => {
    requestRef.current += 1;
    setState({ status: "empty", url: "" });
  }, [setState]);

  const loadSpecimen = useCallback(
    async (accountNo: string) => {
      const requestId = ++requestRef.current;
      lastAccountRef.current = accountNo;
      setState({ status: "loading", url: "" });
      try {
        const res = await fetcher(accountNo);
        if (requestId !== requestRef.current) return;
        const blob = res.data;
        if (
          res.status === 200 &&
          blob?.size > 0 &&
          blob.type.startsWith("image/")
        ) {
          setState({ status: "loaded", url: URL.createObjectURL(blob) });
        } else {
          setState({ status: "empty", url: "" });
        }
      } catch (error: any) {
        if (requestId !== requestRef.current) return;
        const status = error?.response?.status;
        setState({
          status: status === 404 || status === 204 ? "empty" : "error",
          url: "",
        });
      }
    },
    [fetcher, setState],
  );

  const reloadSpecimen = useCallback(() => {
    if (lastAccountRef.current) loadSpecimen(lastAccountRef.current);
  }, [loadSpecimen]);

  useEffect(
    () => () => {
      requestRef.current += 1;
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  return {
    specimen,
    loadSpecimen,
    reloadSpecimen,
    clearSpecimen,
    markNoSpecimen,
  };
};
