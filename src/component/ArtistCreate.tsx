import React, { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { authenticatedFetch } from "../utils/authenticatedFetch";
import { getApiBaseUrl } from "../utils/api";
import { getErrorMessage } from "../utils/getErrorMessage";
import { useUser } from "../context/UserContext";
import Navbar from "./Navbar";
import Artwork from "./landing/Artwork";
import { Link } from "react-router-dom";
import { ArrowRight } from "@phosphor-icons/react";

type CreateArtistInput = {
  artistName: string;
  bio?: string;
};

const ArtistCreate = () => {
  const { getAccessTokenSilently } = useAuth0();
  const { refreshUser } = useUser();

  const [formData, setFormData] = useState<CreateArtistInput>({
    artistName: "",
    bio: "",
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const [created, setCreated] = useState(false);
  const [touched, setTouched] = useState(false);
  const name = formData.artistName.trim();
  const invalid = name.length < 2;
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setTouched(true);
    if (invalid) return;
    setLoading(true);
    setStatus("");

    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/artist`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            artistName: name,
            bio: formData.bio || undefined,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create artist");
      }

      setCreated(true);
      refreshUser();
    } catch (error: unknown) {
      setStatus(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar
        backPath="/dashboard"
        breadcrumbs={[{ label: "Create artist" }]}
      />
      <main className="listen listen-page">
        <div className="listen-create">
          <section>
            <div className="listen-label">Artist studio</div>
            <h1>
              {created
                ? "Your profile is ready."
                : "Create your artist profile"}
            </h1>
            <p className="listen-bio mb-7">
              {created
                ? "Open the studio to upload your first track."
                : "Choose the name listeners will see on your music."}
            </p>
            {created ? (
              <Link to="/dashboard" className="listen-btn primary">
                Open studio <ArrowRight />
              </Link>
            ) : (
              <form className="listen-form" onSubmit={handleSubmit} noValidate>
                <label>
                  Artist name <small>{formData.artistName.length}/50</small>
                  <input
                    required
                    minLength={2}
                    maxLength={50}
                    placeholder="Your artist name"
                    disabled={loading}
                    value={formData.artistName}
                    aria-invalid={touched && invalid}
                    onBlur={() => setTouched(true)}
                    onChange={(e) =>
                      setFormData({ ...formData, artistName: e.target.value })
                    }
                  />
                  {touched && invalid && (
                    <span role="alert">Enter at least two characters.</span>
                  )}
                </label>
                <label>
                  Bio (optional) <small>{formData.bio?.length ?? 0}/500</small>
                  <textarea
                    maxLength={500}
                    rows={4}
                    placeholder="Tell listeners about your sound"
                    disabled={loading}
                    value={formData.bio}
                    onChange={(e) =>
                      setFormData({ ...formData, bio: e.target.value })
                    }
                  />
                </label>
                {status && <p role="alert">{status}</p>}
                <button className="listen-btn primary" disabled={loading}>
                  {loading ? "Creating profile…" : "Create profile"}{" "}
                  <ArrowRight />
                </button>
              </form>
            )}
          </section>
          <aside className="listen-proof">
            <Artwork
              artist
              name={name || "Artist"}
              className="rounded-full size-36 text-5xl mb-6"
            />
            <div className="listen-label">
              {created ? "Artist" : "Profile preview"}
            </div>
            <h2>{name || "Your artist name"}</h2>
            {formData.bio && <p className="listen-bio">{formData.bio}</p>}
          </aside>
        </div>
      </main>
    </>
  );
};
export default ArtistCreate;
