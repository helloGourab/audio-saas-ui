import { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getApiBaseUrl } from "../../utils/api";
import { getErrorMessage } from "../../utils/getErrorMessage";
import Artwork from "../landing/Artwork";
import type { Track, PublicArtistProfile } from "../../types/track";
import AlbumGrid from "../landing/AlbumGrid";
import { Link } from "react-router-dom";
import PublicTrackItem from "../track/PublicTrackItem";
import DiscographyList from "../track/DiscographyList";
import { useAuthWall } from "../../context/AuthWallContext";
import { SealCheck, ArrowUpRight, Check, Plus } from "@phosphor-icons/react";
interface ArtistProfileViewProps {
  landing?: boolean;
  profile: PublicArtistProfile;
  currentPlayingTrackId?: string;
  onPlayTrack: (track: Track) => void;
}

export default function ArtistProfileView({
  landing,
  profile,
  currentPlayingTrackId,
  onPlayTrack,
}: ArtistProfileViewProps) {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const { triggerAuthWall } = useAuthWall();

  // Following state
  const [isFollowing, setIsFollowing] = useState(false);
  const [followingLoading, setFollowingLoading] = useState(isAuthenticated);
  const [toggleLoading, setToggleLoading] = useState(false);

  const [expanded, setExpanded] = useState(false);
  const [followers, setFollowers] = useState(profile._count.followers);
  const [viewDiscography, setViewDiscography] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!isAuthenticated) return;
    const controller = new AbortController();
    authenticatedFetch(
      getAccessTokenSilently,
      getApiBaseUrl() + "/artist/" + profile.id + "/following",
      { signal: controller.signal },
    )
      .then((res) => {
        if (!res.ok) throw Error();
        return res.json();
      })
      .then((data) => {
        if (!controller.signal.aborted) setIsFollowing(data.isFollowing);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError("Couldn’t check follow status.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setFollowingLoading(false);
      });
    return () => controller.abort();
  }, [profile.id, isAuthenticated, getAccessTokenSilently]);
  const handleFollowToggle = async () => {
    if (!isAuthenticated) {
      triggerAuthWall("Follow this artist to receive updates and news.");
      return;
    }

    setError("");
    setToggleLoading(true);
    try {
      const baseUrl = getApiBaseUrl();
      const method = isFollowing ? "DELETE" : "POST";
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/artist/${profile.id}/follow`,
        {
          method,
        },
      );

      if (!response.ok) {
        throw new Error(
          `Failed to ${isFollowing ? "unfollow" : "follow"} artist`,
        );
      }

      setIsFollowing(!isFollowing);
      setFollowers((n) => Math.max(0, n + (isFollowing ? -1 : 1)));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setToggleLoading(false);
    }
  };
  const { artistName, bio, verified, _count, albums } = profile;
  const tracks = profile.tracks;
  const Heading = landing ? "h2" : "h1";
  const playback = { currentPlayingTrackId, onPlayTrack };
  return (
    <div className="space-y-7">
      <header className={landing ? "listen-preview" : "listen-hero"}>
        <Artwork
          artist
          name={artistName}
          src={profile.avatarUrl || profile.profileImageUrl}
          className="portrait rounded-full"
        />
        <div className="min-w-0 flex-1">
          {!landing && <div className="listen-label">Artist</div>}
          <Heading>
            {artistName}
            {verified && (
              <SealCheck
                weight="fill"
                className="inline text-spotify-green ms-2"
                size="0.76em"
                aria-label="Verified artist"
              />
            )}
          </Heading>
          <div className="listen-meta">
            {followers} follower{followers !== 1 && "s"} · {_count.tracks} track
            {_count.tracks !== 1 && "s"} · {_count.albums} album
            {_count.albums !== 1 && "s"}
          </div>
          {!landing && bio && (
            <p className="listen-bio">
              {expanded || bio.length <= 155 ? bio : bio.slice(0, 155) + "…"}{" "}
              {bio.length > 155 && (
                <button
                  aria-expanded={expanded}
                  className="font-bold text-white"
                  onClick={() => setExpanded(!expanded)}
                >
                  {expanded ? "Less" : "Read more"}
                </button>
              )}
            </p>
          )}
        </div>
        <div className="listen-actions">
          <button
            className="listen-btn"
            aria-pressed={isFollowing}
            disabled={followingLoading || toggleLoading}
            onClick={handleFollowToggle}
          >
            {isFollowing ? (
              <>
                <Check />
                Following
              </>
            ) : (
              <>
                <Plus />
                Follow
              </>
            )}
          </button>
          {landing && (
            <Link
              className="listen-btn"
              to={"/artist/" + encodeURIComponent(artistName)}
            >
              View profile <ArrowUpRight />
            </Link>
          )}
        </div>
      </header>
      {error && <p role="alert">{error}</p>}
      <section>
        <h2>Tracks</h2>
        {viewDiscography ? (
          <DiscographyList
            profile={profile}
            {...playback}
            onCollapse={() => setViewDiscography(false)}
          />
        ) : (
          <>
            {tracks.map((track) => (
              <PublicTrackItem
                key={track.id}
                track={track}
                profile={profile}
                {...playback}
              />
            ))}
            {!tracks.length && (
              <p className="listen-note">No tracks released yet.</p>
            )}
            {_count.tracks > tracks.length && (
              <button
                className="listen-btn mt-4"
                onClick={() => setViewDiscography(true)}
              >
                View full discography
              </button>
            )}
          </>
        )}
      </section>
      <AlbumGrid albums={albums} artistName={artistName} {...playback} />
    </div>
  );
}
