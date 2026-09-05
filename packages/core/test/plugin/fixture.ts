import { AgentV2 } from "@demug-ai/core/agent"
import { AISDK } from "@demug-ai/core/aisdk"
import { Catalog } from "@demug-ai/core/catalog"
import { CommandV2 } from "@demug-ai/core/command"
import { Credential } from "@demug-ai/core/credential"
import { AppNodeBuilder } from "@demug-ai/core/effect/app-node-builder"
import { LayerNodePlatform } from "@demug-ai/core/effect/app-node-platform"
import { LayerNode } from "@demug-ai/core/effect/layer-node"
import { EventV2 } from "@demug-ai/core/event"
import { FileSystem } from "@demug-ai/core/filesystem"
import { FSUtil } from "@demug-ai/core/fs-util"
import { Integration } from "@demug-ai/core/integration"
import { Location } from "@demug-ai/core/location"
import { Npm } from "@demug-ai/core/npm"
import { PluginV2 } from "@demug-ai/core/plugin"
import { Reference } from "@demug-ai/core/reference"
import { SkillV2 } from "@demug-ai/core/skill"
import { Effect, Layer } from "effect"
import { tempLocationLayer } from "../fixture/location"

const npmLayer = Layer.succeed(
  Npm.Service,
  Npm.Service.of({
    add: () => Effect.succeed({ directory: "", entrypoint: undefined }),
    install: () => Effect.void,
    which: () => Effect.succeed(undefined),
  }),
)

export const PluginTestLayer = AppNodeBuilder.build(
  LayerNode.group([
    FileSystem.node,
    FSUtil.node,
    Location.node,
    Npm.node,
    Credential.node,
    EventV2.node,
    LayerNodePlatform.httpClient,
    PluginV2.node,
    AgentV2.node,
    AISDK.node,
    Catalog.node,
    CommandV2.node,
    Integration.node,
    Reference.node,
    SkillV2.node,
  ]),
  [
    [Location.node, tempLocationLayer],
    [Npm.node, npmLayer],
  ],
)
