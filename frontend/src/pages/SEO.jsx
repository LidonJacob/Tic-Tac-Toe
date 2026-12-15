import { useEffect } from "react";

const SEO = ({ title, description, noindex = false }) => {
  useEffect(() => {
    document.title = title;
    const descriptionTag = document.querySelector(`meta[name="description"]`);

    if (descriptionTag) {
      descriptionTag.setAttribute("content", description);
    }

    let robotsTag = document.querySelector(`meta[name="robots"]`);

    if (!robotsTag) {
      robotsTag = document.createElement("meta");
      robotsTag.setAttribute("name", "robots");
      document.head.appendChild(robotsTag);
    }

    robotsTag.setAttribute(
      "content",
      noindex ? "noindex, nofollow" : "index, follow",
    );
  }, [title, description, noindex]);

  return null;
};

export default SEO;
