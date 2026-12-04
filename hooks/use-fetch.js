import { useState } from "react";
import { toast } from "sonner";

const useFetch = (cb) => {
  const [data, setData] = useState(undefined);
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);

  const fn = async (...args) => {
    setLoading(true);
    setError(null);

    try {
      const response = await cb(...args);
      setData(response);
      setError(null);
    } catch (error) {
      setError(error);
      // In production Next replaces server errors with a long generic message (with a digest).
      toast.error(
        error.message === "Failed to fetch"
          ? "Can't reach the server — check that it's running and try again."
          : error.digest
            ? "Something went wrong — please try again."
            : error.message
      );
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, fn, setData };
};

export default useFetch;