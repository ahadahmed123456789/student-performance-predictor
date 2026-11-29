export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const studyHours = Number(body.study_hours ?? 2.0);
    const attendance = Number(body.attendance ?? 80.0);
    const mentalHealth = Number(body.mental_health ?? 5);
    const sleepHours = Number(body.sleep_hours ?? 7.0);
    const ptjEncoded = body.part_time_job === "Yes" || body.ptj_encoded === 1 ? 1 : 0;

    const modelUrl = new URL("/model.json", context.request.url);
    const modelRes = await context.env.ASSETS.fetch(modelUrl);
    const model = await modelRes.json();

    const features = [studyHours, attendance, mentalHealth, sleepHours, ptjEncoded];
    let sum = 0;
    for (const tree of model.trees) {
      let node = 0;
      while (tree.children_left[node] !== -1) {
        const featIdx = tree.feature[node];
        node = features[featIdx] <= tree.threshold[node]
          ? tree.children_left[node]
          : tree.children_right[node];
      }
      sum += tree.value[node];
    }

    const score = Math.max(0, Math.min(100, sum / model.trees.length));
    return new Response(JSON.stringify({ predicted_score: Number(score.toFixed(2)) }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
}
