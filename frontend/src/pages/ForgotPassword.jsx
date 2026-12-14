import { useState } from "react";
import api from "../services/api";
import { toast } from "react-toastify";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [stage, setStage] = useState("request");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await api.post("/auth/forgot-password", { email });

      toast.success(response.data.message);
      setStage("reset");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to request password reset",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return <div>ForgotPassword</div>;
};

export default ForgotPassword;
