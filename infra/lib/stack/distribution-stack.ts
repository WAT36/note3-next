import * as cdk from "aws-cdk-lib";
import * as acm from "aws-cdk-lib/aws-certificatemanager";
import * as route53 from "aws-cdk-lib/aws-route53";
import { Construct } from "constructs";
import * as dotenv from "dotenv";
import { makeNote3LambdaEdgeIamRole } from "../service/iam";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as path from "path";
import * as cloudfront from "aws-cdk-lib/aws-cloudfront";
import * as origins from "aws-cdk-lib/aws-cloudfront-origins";
import * as s3 from "aws-cdk-lib/aws-s3";
import { makeRecordsToDistribution } from "../service/route53";

dotenv.config();

type DistributionStackProps = {
  env: string;
  s3Bucket: s3.Bucket;
  frontCertificate: acm.Certificate;
  hostedZone: route53.HostedZone;
};

// CloudFront
export class DistributionStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: DistributionStackProps) {
    super(scope, id, {
      env: { region: "us-east-1" },
      crossRegionReferences: true,
    });

    // Cognito at edge Lambda
    const edgeLambdaRole = makeNote3LambdaEdgeIamRole(this, props.env);
    const edgeLambda = new lambda.Function(
      this,
      `${props.env}Note3CognitoLambdaAtEdge`,
      {
        runtime: lambda.Runtime.NODEJS_24_X,
        handler: "index.handler",
        role: edgeLambdaRole.iamRole,
        // viewer-requestのLambda@Edgeはzip 1MB制限があるため実行に不要なファイルを除外
        code: lambda.Code.fromAsset(
          path.join(__dirname, "../service/lambda-edge/cognito-at-edge"),
          {
            exclude: [
              "ids.json",
              "ids.json.bkup",
              "ids.prd.json",
              "pnpm-lock.yaml",
              "pnpm-workspace.yaml",
              "node_modules/.pnpm",
              "node_modules/.modules.yaml",
              "node_modules/.pnpm-workspace-state-v1.json",
              "**/*.map",
              "**/*.md",
              "**/*.ts",
              "**/*.d.cts",
              "**/*.d.mts",
              "node_modules/axios/dist/browser",
              "node_modules/axios/dist/esm",
              "node_modules/axios/dist/axios*.js",
              "node_modules/axios/lib",
              "node_modules/*/test",
              "node_modules/*/docs",
              "node_modules/pino/benchmarks",
            ],
          }
        ),
      }
    );

    // CloudFront Function: サブディレクトリのURLを /index.html に書き換え
    const urlRewriteFunction = new cloudfront.Function(
      this,
      `${props.env}Note3UrlRewriteFunction`,
      {
        code: cloudfront.FunctionCode.fromInline(`
function handler(event) {
  var request = event.request;
  var uri = request.uri;
  if (uri.endsWith('/')) {
    request.uri += 'index.html';
  } else if (!uri.includes('.')) {
    request.uri += '/index.html';
  }
  return request;
}
        `),
      }
    );

    // cloudfront
    const distribution = new cloudfront.Distribution(
      this,
      `${props.env}Note3Distribution`,
      {
        defaultRootObject: "index.html",
        errorResponses: [
          {
            ttl: cdk.Duration.seconds(300),
            httpStatus: 404,
            responseHttpStatus: 404,
            responsePagePath: "/404.html",
          },
        ],
        defaultBehavior: {
          origin: new origins.S3Origin(props.s3Bucket),
          allowedMethods: cloudfront.AllowedMethods.ALLOW_GET_HEAD_OPTIONS,
          cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
          viewerProtocolPolicy:
            cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          // prd: CloudFront Function で URL rewrite
          // dev/stg: Lambda@Edge 内で URL rewrite + 認証
          functionAssociations:
            props.env === "prd"
              ? [
                  {
                    function: urlRewriteFunction,
                    eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
                  },
                ]
              : [],
          edgeLambdas:
            props.env === "prd"
              ? []
              : [
                  {
                    functionVersion: edgeLambda.currentVersion,
                    eventType: cloudfront.LambdaEdgeEventType.VIEWER_REQUEST,
                  },
                ],
        },
        domainNames: [process.env.FRONT_DOMAIN_NAME || ""],
        certificate: props.frontCertificate,
      }
    );

    const cfnDistribution = distribution.node
      .defaultChild as cloudfront.CfnDistribution;
    // OAC
    const cfnOriginAccessControl = new cloudfront.CfnOriginAccessControl(
      this,
      `${props.env}Note3OriginAccessControl`,
      {
        originAccessControlConfig: {
          name: `${props.env}Note3OriginAccessControlForContentsBucket`,
          originAccessControlOriginType: "s3",
          signingBehavior: "always",
          signingProtocol: "sigv4",
          description: "Access Control",
        },
      }
    );
    // OAI削除（勝手に設定されるため）
    cfnDistribution.addPropertyOverride(
      "DistributionConfig.Origins.0.S3OriginConfig.OriginAccessIdentity",
      ""
    );
    // OAC設定
    cfnDistribution.addPropertyOverride(
      "DistributionConfig.Origins.0.OriginAccessControlId",
      cfnOriginAccessControl.attrId
    );
    cfnDistribution.addPropertyDeletionOverride(
      "DistributionConfig.Origins.0.CustomOriginConfig"
    );

    // DNS Record
    makeRecordsToDistribution(
      this,
      process.env.FRONT_DOMAIN_NAME || "",
      distribution,
      props.hostedZone
    );
  }
}
