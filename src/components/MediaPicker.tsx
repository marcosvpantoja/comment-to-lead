"use client";

import { useState, useTransition } from "react";
import { listMedia } from "@/app/actions/config";
import type { IgMediaItem } from "@/lib/instagram";

export default function MediaPicker({
  initialMedia,
  initialSelectedId,
}: {
  initialMedia: IgMediaItem[];
  initialSelectedId: string | null;
}) {
  const [media, setMedia] = useState(initialMedia);
  const [selected, setSelected] = useState(initialSelectedId ?? "");
  const [pickerOpen, setPickerOpen] = useState(!initialSelectedId);
  const [isPending, startTransition] = useTransition();

  function handleRefresh() {
    startTransition(async () => {
      setMedia(await listMedia());
    });
  }

  function pick(id: string) {
    setSelected(id);
    setPickerOpen(false);
  }

  const feedMedia = media.filter((m) => m.media_product_type !== "REELS");
  const reelsMedia = media.filter((m) => m.media_product_type === "REELS");
  const specificInReels = Boolean(selected) && reelsMedia.some((m) => m.id === selected);

  const selectedItem = media.find((m) => m.id === selected);
  const showDetail = Boolean(selected) && !pickerOpen;
  const activeList = selectedItem?.media_product_type === "REELS" ? reelsMedia : feedMedia;
  const activeIndex = activeList.findIndex((m) => m.id === selected);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <label className="flex w-fit items-center gap-2 rounded-lg border border-border p-2 text-xs has-[:checked]:border-brand has-[:checked]:bg-brand/5">
          <input
            type="radio"
            name={showDetail ? undefined : "specific_media_id"}
            value=""
            checked={selected === ""}
            onChange={() => setSelected("")}
            className="accent-brand"
          />
          Qualquer post
        </label>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isPending}
          className="flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-1 text-xs font-medium text-brand transition-colors hover:bg-brand/20 disabled:opacity-60"
        >
          {isPending ? "Atualizando..." : "↻ Atualizar posts"}
        </button>
      </div>

      {showDetail && (
        <input type="hidden" name="specific_media_id" value={selected} />
      )}

      {media.length === 0 ? (
        <p className="text-sm text-foreground/50">
          Nenhum post encontrado (conecte o Instagram primeiro).
        </p>
      ) : showDetail ? (
        selectedItem ? (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-border p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedItem.thumbnail_url ?? selectedItem.media_url}
              alt={selectedItem.caption ?? "post"}
              className="h-56 w-56 rounded-lg object-cover sm:h-72 sm:w-72"
            />
            {selectedItem.caption && (
              <p className="line-clamp-2 max-w-sm text-center text-xs text-foreground/60">
                {selectedItem.caption}
              </p>
            )}
            {selectedItem.permalink && (
              <a
                href={selectedItem.permalink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-brand hover:underline"
              >
                Ver no Instagram ↗
              </a>
            )}

            <div className="mt-1 flex items-center gap-2">
              <button
                type="button"
                onClick={() => pick(activeList[activeIndex - 1].id)}
                disabled={activeIndex <= 0}
                className="rounded-full bg-brand/10 px-3 py-1 text-xs font-medium text-brand transition-colors hover:bg-brand/20 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ← Anterior
              </button>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground/70 transition-colors hover:bg-foreground/5"
              >
                Trocar post
              </button>
              <button
                type="button"
                onClick={() => pick(activeList[activeIndex + 1].id)}
                disabled={activeIndex === -1 || activeIndex >= activeList.length - 1}
                className="rounded-full bg-brand/10 px-3 py-1 text-xs font-medium text-brand transition-colors hover:bg-brand/20 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Próximo →
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-border p-4 text-center">
            <p className="text-xs text-foreground/50">
              Não foi possível carregar a prévia deste post (pode não estar entre os posts mais
              recentes buscados).
            </p>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground/70 transition-colors hover:bg-foreground/5"
            >
              Trocar post
            </button>
          </div>
        )
      ) : (
        <div>
          <input
            type="radio"
            id="tab-feed"
            name="media_tab_ui"
            defaultChecked={!specificInReels}
            className="peer/feed sr-only"
          />
          <input
            type="radio"
            id="tab-reels"
            name="media_tab_ui"
            defaultChecked={specificInReels}
            className="peer/reels sr-only"
          />

          <label
            htmlFor="tab-feed"
            className="mr-1 inline-block cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium text-foreground/50 peer-checked/feed:bg-brand/10 peer-checked/feed:text-brand"
          >
            Feed
          </label>
          <label
            htmlFor="tab-reels"
            className="inline-block cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium text-foreground/50 peer-checked/reels:bg-brand/10 peer-checked/reels:text-brand"
          >
            Reels
          </label>

          <div className="mt-3 hidden grid-cols-3 gap-3 sm:grid-cols-5 peer-checked/feed:grid">
            {feedMedia.length === 0 && (
              <p className="col-span-full text-xs text-foreground/40">Nenhum post no feed.</p>
            )}
            {feedMedia.map((m) => (
              <label
                key={m.id}
                className="flex flex-col items-center gap-1.5 rounded-lg border border-border p-2 text-xs has-[:checked]:border-brand has-[:checked]:bg-brand/5"
              >
                <input
                  type="radio"
                  name="specific_media_id"
                  value={m.id}
                  checked={selected === m.id}
                  onChange={() => pick(m.id)}
                  className="accent-brand"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={m.thumbnail_url ?? m.media_url}
                  alt={m.caption ?? "post"}
                  className="h-16 w-16 rounded-md object-cover"
                />
              </label>
            ))}
          </div>

          <div className="mt-3 hidden grid-cols-3 gap-3 sm:grid-cols-5 peer-checked/reels:grid">
            {reelsMedia.length === 0 && (
              <p className="col-span-full text-xs text-foreground/40">Nenhum reels.</p>
            )}
            {reelsMedia.map((m) => (
              <label
                key={m.id}
                className="flex flex-col items-center gap-1.5 rounded-lg border border-border p-2 text-xs has-[:checked]:border-brand has-[:checked]:bg-brand/5"
              >
                <input
                  type="radio"
                  name="specific_media_id"
                  value={m.id}
                  checked={selected === m.id}
                  onChange={() => pick(m.id)}
                  className="accent-brand"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={m.thumbnail_url ?? m.media_url}
                  alt={m.caption ?? "post"}
                  className="h-16 w-16 rounded-md object-cover"
                />
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
