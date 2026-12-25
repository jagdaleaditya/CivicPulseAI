import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { base, tokenKey } from "../api/api";

function PrivateImage({ id, admin }) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    let src;
    fetch(
      base + "/api" + (admin ? "/admin" : "") + "/complaints/" + id + "/image",
      {
        signal: controller.signal,
        headers: {
          Authorization: "Bearer " + localStorage.getItem(tokenKey(admin)),
        },
      },
    )
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.blob();
      })
      .then((blob) => {
        if (controller.signal.aborted) return;
        src = URL.createObjectURL(blob);
        setUrl(src);
      })
      .catch(() => {
        if (!controller.signal.aborted) setUrl("");
      });
    return () => {
      controller.abort();
      if (src) URL.revokeObjectURL(src);
    };
  }, [id, admin]);
  if (!url)
    return <p>{url === null ? "Loading photo…" : "Photo unavailable"}</p>;
  return <img className="photo" src={url} alt="Report attachment" />;
}

export default function Evidence({ report, preview }) {
  const { demo, admin } = useOutletContext();
  return demo || preview ? (
    <img
      className="photo"
      alt="Report attachment"
      src={preview || report.image}
    />
  ) : (
    <PrivateImage key={report.image} admin={admin} id={report.id} />
  );
}
