import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { format } from "date-fns";
import clsx from "clsx";
import {
  FiAlertCircle,
  FiCheck,
  FiClock,
  FiDownload,
  FiEdit3,
  FiExternalLink,
  FiFileText,
  FiGlobe,
  FiRefreshCw,
  FiTrash2,
  FiUpload,
} from "react-icons/fi";
import { PiMegaphoneLight } from "react-icons/pi";
import Breadcrumb from "../../Components/common/BreadCrumb";
import { useAuthStore } from "../../store/authStore";
import {
  addLink,
  addPdf,
  addText,
  deleteSource,
  downloadSource,
  errorMessage,
  getSources,
  parseUtc,
  reindexSource,
  updateSource,
} from "../../api/admin/admin";
import type { Source, SourceOptions, SourceStatus, SourceType } from "../../api/admin/admin";

const MAX_PDF_BYTES = 10 * 1024 * 1024;

const card = "rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]";
const field =
  "w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white/90";
const label = "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";
const iconButton =
  "rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200";

const TYPES: { type: SourceType; name: string; icon: React.ReactNode }[] = [
  { type: "pdf", name: "PDF", icon: <FiFileText /> },
  { type: "url", name: "Web link", icon: <FiGlobe /> },
  { type: "text", name: "Write text", icon: <FiEdit3 /> },
];

const STATUS: Record<SourceStatus, { text: string; style: string; icon: React.ReactNode }> = {
  pending: {
    text: "Queued",
    style: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    icon: <FiClock className="h-3 w-3" />,
  },
  processing: {
    text: "Indexing",
    style: "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400",
    icon: <FiRefreshCw className="h-3 w-3 animate-spin" />,
  },
  ready: {
    text: "Ready",
    style: "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400",
    icon: <FiCheck className="h-3 w-3" />,
  },
  failed: {
    text: "Failed",
    style: "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400",
    icon: <FiAlertCircle className="h-3 w-3" />,
  },
};

const isIndexing = (source: Source) => source.status === "pending" || source.status === "processing";

interface SourcesProps {
  /** Show only one kind of source. */
  only?: SourceType;
  title?: string;
  description?: string;
}

export const Sources = ({
  only,
  title = "Knowledge Sources",
  description = "Everything the chatbot can answer from",
}: SourcesProps) => {
  const workspaceId = useAuthStore((state) => state.currentWorkspace?.id) ?? "";
  const queryClient = useQueryClient();
  const queryKey = ["sources", workspaceId];

  const { data, isLoading, error } = useQuery({
    queryKey,
    queryFn: () => getSources(workspaceId),
    enabled: !!workspaceId,
    refetchInterval: (query) => (query.state.data?.some(isIndexing) ? 2000 : false),
  });
  const sources = (data ?? []).filter((source) => !only || source.source_type === only);
  const refresh = () => queryClient.invalidateQueries({ queryKey });

  return (
    <div>
      <Breadcrumb pageTitle={title} pageDesc={description} />
      {!workspaceId ? (
        <div className={`${card} text-sm text-gray-500 dark:text-gray-400`}>
          Select or create a workspace to manage its knowledge.
        </div>
      ) : (
        <>
          <AddSource key={`${workspaceId}-${only}`} workspaceId={workspaceId} only={only} onAdded={refresh} />

          <div className={`${card} mt-6`}>
            <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
              {sources.length} {sources.length === 1 ? "source" : "sources"}
            </h3>
            {isLoading ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">Loading sources...</p>
            ) : error ? (
              <p className="text-sm text-red-600 dark:text-red-400">{errorMessage(error)}</p>
            ) : sources.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                Nothing here yet. Until you add something, the bot passes every question to a person.
              </p>
            ) : (
              <div className="space-y-3">
                {sources.map((source) => (
                  <SourceRow key={source.id} source={source} workspaceId={workspaceId} onChanged={refresh} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

interface AddSourceProps {
  workspaceId: string;
  only?: SourceType;
  onAdded: () => void;
}

const AddSource = ({ workspaceId, only, onAdded }: AddSourceProps) => {
  const [type, setType] = useState<SourceType>(only ?? "pdf");
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [links, setLinks] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isNotice, setIsNotice] = useState(false);
  const [publishedOn, setPublishedOn] = useState("");
  const [expiresOn, setExpiresOn] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const linkList = links.split(/\s+/).filter(Boolean);
  const canSubmit =
    type === "pdf" ? files.length > 0 : type === "url" ? linkList.length > 0 : !!title.trim() && !!content.trim();

  const addFiles = (added: File[]) => {
    const valid = added.filter((file) => {
      const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      if (!isPdf) toast.error(`${file.name} is not a PDF`);
      else if (file.size > MAX_PDF_BYTES) toast.error(`${file.name} is larger than 10 MB`);
      return isPdf && file.size <= MAX_PDF_BYTES;
    });
    setFiles((current) => [...current, ...valid]);
  };

  const add = useMutation({
    mutationFn: async () => {
      const options: SourceOptions = {
        is_notice: isNotice,
        published_at: publishedOn ? new Date(`${publishedOn}T00:00:00`).toISOString() : undefined,
        expires_at: expiresOn ? new Date(`${expiresOn}T23:59:59`).toISOString() : undefined,
      };
      if (type === "text") {
        await addText(workspaceId, title, content, options);
        return;
      }
      // One bad file or link must not discard the others, so keep what failed.
      if (type === "pdf") {
        const failed: File[] = [];
        for (const file of files) {
          try {
            await addPdf(workspaceId, file, options);
          } catch (error) {
            failed.push(file);
            toast.error(`${file.name}: ${errorMessage(error)}`);
          }
        }
        setFiles(failed);
        return failed.length > 0;
      }
      const failed: string[] = [];
      for (const link of linkList) {
        try {
          await addLink(workspaceId, link, options);
        } catch (error) {
          failed.push(link);
          toast.error(`${link}: ${errorMessage(error)}`);
        }
      }
      setLinks(failed.join("\n"));
      return failed.length > 0;
    },
    onSuccess: (someFailed) => {
      onAdded();
      if (someFailed) return;
      toast.success("Added. Indexing runs in the background.");
      setTitle("");
      setContent("");
      setIsNotice(false);
      setPublishedOn("");
      setExpiresOn("");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  return (
    <form
      className={card}
      onSubmit={(event) => {
        event.preventDefault();
        add.mutate();
      }}
    >
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Add knowledge</h3>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        One language is enough. People can ask in any language and get a reply in theirs.
      </p>

      {!only && (
        <div className="mt-5 inline-flex flex-wrap gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-800/80">
          {TYPES.map((option) => (
            <button
              key={option.type}
              type="button"
              aria-pressed={type === option.type}
              onClick={() => setType(option.type)}
              className={clsx(
                "flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all",
                type === option.type
                  ? "bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-white"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              )}
            >
              {option.icon}
              {option.name}
            </button>
          ))}
        </div>
      )}

      <div className="mt-5">
        {type === "pdf" && (
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setIsDragging(false);
              addFiles(Array.from(event.dataTransfer.files));
            }}
            className={clsx(
              "rounded-2xl border-2 border-dashed p-8 text-center transition-colors",
              isDragging
                ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
                : "border-gray-300 dark:border-gray-700"
            )}
          >
            <FiUpload className="mx-auto mb-3 h-10 w-10 text-gray-400" />
            <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
              Drop PDF files here, up to 10 MB each. Scanned pages without selectable text can't be read.
            </p>
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/[0.03]"
            >
              Select files
            </button>
            <input
              ref={fileInput}
              type="file"
              accept=".pdf,application/pdf"
              multiple
              className="hidden"
              onChange={(event) => {
                addFiles(Array.from(event.target.files ?? []));
                event.target.value = "";
              }}
            />
            {files.length > 0 && (
              <ul className="mx-auto mt-4 max-w-md space-y-1 text-left text-sm text-gray-700 dark:text-gray-300">
                {files.map((file, index) => (
                  <li key={index} className="flex items-center justify-between gap-3">
                    <span className="truncate">{file.name}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${file.name}`}
                      onClick={() => setFiles((current) => current.filter((_, i) => i !== index))}
                      className={iconButton}
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {type === "url" && (
          <div>
            <label htmlFor="source-links" className={label}>
              Links, one per line
            </label>
            <textarea
              id="source-links"
              rows={3}
              value={links}
              onChange={(event) => setLinks(event.target.value)}
              placeholder="https://college.edu/notices/fees"
              className={field}
            />
            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
              Reads exactly these pages or PDF links, not the pages they link to.
            </p>
          </div>
        )}

        {type === "text" && (
          <div className="space-y-4">
            <div>
              <label htmlFor="source-title" className={label}>
                Title
              </label>
              <input
                id="source-title"
                maxLength={255}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Semester fee deadline"
                className={field}
              />
            </div>
            <div>
              <label htmlFor="source-content" className={label}>
                Text
              </label>
              <textarea
                id="source-content"
                rows={6}
                maxLength={200000}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                className={field}
              />
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-700">
          <input
            type="checkbox"
            checked={isNotice}
            onChange={(event) => setIsNotice(event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-brand-500"
          />
          <span>
            <span className="block text-sm font-medium text-gray-700 dark:text-gray-300">This is a notice</span>
            <span className="text-xs text-gray-500 dark:text-gray-400">Newer notices win over older ones</span>
          </span>
        </label>
        <div>
          <label htmlFor="source-published" className={label}>
            Published on
          </label>
          {/* index.css hides the native date icon, so open the picker on click */}
          <input
            id="source-published"
            type="date"
            value={publishedOn}
            onClick={(event) => event.currentTarget.showPicker?.()}
            onChange={(event) => setPublishedOn(event.target.value)}
            className={`${field} dark:[color-scheme:dark]`}
          />
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Empty means now. A future date schedules it.</p>
        </div>
        <div>
          <label htmlFor="source-expires" className={label}>
            Stop using after
          </label>
          <input
            id="source-expires"
            type="date"
            value={expiresOn}
            min={publishedOn || undefined}
            onClick={(event) => event.currentTarget.showPicker?.()}
            onChange={(event) => setExpiresOn(event.target.value)}
            className={`${field} dark:[color-scheme:dark]`}
          />
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Empty means it never expires.</p>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="submit"
          disabled={!canSubmit || add.isPending}
          className="rounded-lg bg-brand-500 px-6 py-3 text-sm font-medium text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {add.isPending ? "Adding..." : "Add to knowledge"}
        </button>
      </div>
    </form>
  );
};

interface SourceRowProps {
  source: Source;
  workspaceId: string;
  onChanged: () => void;
}

const SourceRow = ({ source, workspaceId, onChanged }: SourceRowProps) => {
  const run = useMutation({
    mutationFn: (action: () => Promise<unknown>) => action(),
    onSuccess: onChanged,
    onError: (error) => toast.error(errorMessage(error)),
  });
  const status = STATUS[source.status];
  const now = new Date();
  const expired = source.expires_at && parseUtc(source.expires_at) <= now;
  const scheduled = parseUtc(source.published_at) > now;

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center dark:border-gray-700">
      <div className="hidden rounded-lg bg-brand-50 p-3 text-brand-500 sm:block dark:bg-brand-500/10 dark:text-brand-400">
        {TYPES.find((option) => option.type === source.source_type)?.icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="max-w-full truncate text-sm font-medium text-gray-800 dark:text-white/90">{source.title}</h4>
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${status.style}`}>
            {status.icon}
            {status.text}
          </span>
          {source.is_notice && (
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
              Notice
            </span>
          )}
          {(expired || scheduled) && (
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
              {expired ? "Expired, not used" : "Scheduled"}
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Published {format(parseUtc(source.published_at), "d MMM yyyy")}
          {source.expires_at && ` • Until ${format(parseUtc(source.expires_at), "d MMM yyyy")}`}
          {source.chunk_count > 0 && ` • ${source.chunk_count} ${source.chunk_count === 1 ? "passage" : "passages"}`}
        </p>
        {source.error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{source.error}</p>}
      </div>
      <div className="flex items-center gap-1">
        <button
          title={source.is_notice ? "Treat as a regular document" : "Treat as a notice"}
          aria-label={source.is_notice ? "Treat as a regular document" : "Treat as a notice"}
          disabled={run.isPending}
          onClick={() => run.mutate(() => updateSource(workspaceId, source.id, { is_notice: !source.is_notice }))}
          className={clsx(iconButton, source.is_notice && "text-brand-500 dark:text-brand-400")}
        >
          <PiMegaphoneLight className="h-4 w-4" />
        </button>
        {source.url ? (
          <a href={source.url} target="_blank" rel="noopener noreferrer" title="Open link" aria-label="Open link" className={iconButton}>
            <FiExternalLink className="h-4 w-4" />
          </a>
        ) : (
          source.source_type === "pdf" && (
            <button
              title="Download"
              aria-label="Download"
              disabled={run.isPending}
              onClick={() => run.mutate(() => downloadSource(workspaceId, source))}
              className={iconButton}
            >
              <FiDownload className="h-4 w-4" />
            </button>
          )
        )}
        <button
          title="Read again"
          aria-label="Read again"
          disabled={run.isPending}
          onClick={() => run.mutate(() => reindexSource(workspaceId, source.id))}
          className={iconButton}
        >
          <FiRefreshCw className="h-4 w-4" />
        </button>
        <button
          title="Delete"
          aria-label="Delete"
          disabled={run.isPending}
          onClick={() => {
            if (confirm(`Delete "${source.title}"? The bot will stop using it.`)) {
              run.mutate(() => deleteSource(workspaceId, source.id));
            }
          }}
          className={`${iconButton} hover:text-red-600 dark:hover:text-red-400`}
        >
          <FiTrash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
