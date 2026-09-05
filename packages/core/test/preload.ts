import path from "path"

process.env.DEMUG_DB = ":memory:"
process.env.DEMUG_MODELS_PATH = path.join(import.meta.dir, "plugin", "fixtures", "models-dev.json")
process.env.DEMUG_DISABLE_MODELS_FETCH = "true"
