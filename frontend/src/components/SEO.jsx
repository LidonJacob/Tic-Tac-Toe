import { useEffect } from "react";

const SEO = ({ title, description, noindex = false, canonical }) => {
  useEffect(() => {
    document.title = title;

    let canonicalTag = document.querySelector(`link[rel="canonical"]`);

    if (canonical) {
      if (!canonicalTag) {
        canonicalTag = document.createElement("link");
        canonicalTag.setAttribute("rel", "canonical");
        document.head.appendChild(canonicalTag);
      }

      canonicalTag.setAttribute("href", canonical);
    } else if (canonicalTag) {
      canonicalTag.remove();
    }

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
  }, [title, description, noindex, canonical]);

  return null;
};

export default SEO;
