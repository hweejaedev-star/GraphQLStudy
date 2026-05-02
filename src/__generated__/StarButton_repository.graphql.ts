/**
 * @generated SignedSource<<16f3a2663b416ae579a15139c4e6e98f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type StarButton_repository$data = {
  readonly id: string;
  readonly stargazerCount: number;
  readonly viewerHasStarred: boolean;
  readonly " $fragmentType": "StarButton_repository";
};
export type StarButton_repository$key = {
  readonly " $data"?: StarButton_repository$data;
  readonly " $fragmentSpreads": FragmentRefs<"StarButton_repository">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "StarButton_repository",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "viewerHasStarred",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "stargazerCount",
      "storageKey": null
    }
  ],
  "type": "Repository",
  "abstractKey": null
};

(node as any).hash = "79cec57b1fbb9814993f8d426e13e22d";

export default node;
