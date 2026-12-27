import CreateCollectionForm from "@/components/collections/create-collection-form";

export default function NewCollectionPage() {
  return (
    <main className="px-6 py-8 font-sans-display text-sec-clr lg:px-10">
      <div className="max-w-2xl">
        <h1 className="font-serif-display text-3xl font-semibold text-pry-clr">
          Create a collection
        </h1>
        <p className="mt-1 mb-8 text-sm text-sec-clr/70">
          A collection holds the people, places and memories that belong together.
        </p>
        <CreateCollectionForm />
      </div>
    </main>
  );
}