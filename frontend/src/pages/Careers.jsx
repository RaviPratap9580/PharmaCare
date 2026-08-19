export default function Careers() {
  return (
    <main className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg rounded-3xl p-10">
          <h1 className="text-4xl font-semibold text-slate-900 dark:text-white">Careers</h1>
          <p className="mt-4 text-slate-600 dark:text-slate-300 leading-8 text-lg">
            Join the PharmaCare team and help us build the future of healthcare delivery. We are hiring for remote and on-site positions across product, engineering, operations, and customer support.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {[
            { title: 'Customer Support Specialist', description: 'Provide friendly assistance to customers and help them place orders smoothly.' },
            { title: 'Delivery Coordinator', description: 'Manage delivery schedules and ensure timely medicine dispatch to patients.' },
            { title: 'Frontend Developer', description: 'Build accessible, responsive interfaces for our healthcare platform.' },
            { title: 'Healthcare Operations Lead', description: 'Optimize workflows and quality controls across our service network.' },
          ].map((job) => (
            <div key={job.title} className="rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6">
              <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">{job.title}</h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300 leading-7">{job.description}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
